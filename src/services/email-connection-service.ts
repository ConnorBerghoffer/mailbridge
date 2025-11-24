import type {
  CreateEmailConnectionInput,
  EmailConnection,
  UpdateEmailConnectionInput,
} from '../types/index.js';
import {
  EmailConnectionError,
  NetworkError,
  OAuthError,
  TimeoutError,
} from '../errors.js';
import { getLogger } from '../utils/logger.js';
import { retry } from '../utils/retry.js';
import { validateCreateInput, validateUpdateInput } from '../utils/validation.js';

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

interface ConnectionResponse {
  connection: EmailConnection;
}

interface TestConnectionResponse {
  success: boolean;
  message: string;
}

interface OAuthInitiateResponse {
  authUrl: string;
  state: string;
}

export interface EmailConnectionServiceOptions {
  baseUrl?: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
  onRequest?: (url: string, options: RequestInit) => void;
  onResponse?: (url: string, response: Response) => void;
  onError?: (url: string, error: Error) => void;
}

function getDefaultBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const env = (import.meta as { env?: { VITE_API_URL?: string } }).env;
    return env?.VITE_API_URL ?? '';
  }
  return process.env.API_URL ?? '';
}

function createTimeoutPromise(timeout: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new TimeoutError(`Request timed out after ${timeout}ms`, timeout));
    }, timeout);
  });
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await Promise.race([
      fetch(url, { ...options, signal: controller.signal }),
      createTimeoutPromise(timeout),
    ]);
    clearTimeout(timeoutId);
    return response as Response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof TimeoutError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError(`Request timed out after ${timeout}ms`, timeout);
    }
    throw new NetworkError(`Network request failed: ${error instanceof Error ? error.message : String(error)}`, url, undefined, error instanceof Error ? error : undefined);
  }
}

export class EmailConnectionService {
  private baseUrl: string;
  private timeout: number;
  private retries: number;
  private retryDelay: number;
  private headers: Record<string, string>;
  private onRequest?: (url: string, options: RequestInit) => void;
  private onResponse?: (url: string, response: Response) => void;
  private onError?: (url: string, error: Error) => void;
  private log = getLogger();

  constructor(options: EmailConnectionServiceOptions = {}) {
    this.baseUrl = options.baseUrl ?? getDefaultBaseUrl();
    this.timeout = options.timeout ?? 30000;
    this.retries = options.retries ?? 0;
    this.retryDelay = options.retryDelay ?? 1000;
    this.headers = options.headers ?? {};
    this.onRequest = options.onRequest;
    this.onResponse = options.onResponse;
    this.onError = options.onError;
  }

  private async makeRequest<T>(
    url: string,
    options: RequestInit,
    retryOptions?: { retries?: number; delay?: number }
  ): Promise<T> {
    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
    const requestOptions: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...this.headers,
        ...options.headers,
      },
      credentials: 'include',
    };

    if (this.onRequest) {
      this.onRequest(fullUrl, requestOptions);
    }

    const performRequest = async (): Promise<T> => {
      try {
        const response = await fetchWithTimeout(fullUrl, requestOptions, this.timeout);

        if (this.onResponse) {
          this.onResponse(fullUrl, response);
        }

        if (!response.ok) {
          let errorData: ApiErrorResponse = {};
          try {
            errorData = (await response.json()) as ApiErrorResponse;
          } catch {
            errorData = { error: `HTTP ${response.status}: ${response.statusText}` };
          }

          const errorMessage = errorData.error ?? errorData.message ?? `HTTP ${response.status}`;
          
          if (response.status >= 500) {
            throw new NetworkError(errorMessage, fullUrl, response.status);
          }
          
          if (response.status === 404) {
            throw new EmailConnectionError(errorMessage, undefined, response.status);
          }

          throw new EmailConnectionError(errorMessage, undefined, response.status);
        }

        return (await response.json()) as T;
      } catch (error) {
        if (this.onError) {
          this.onError(fullUrl, error instanceof Error ? error : new Error(String(error)));
        }
        throw error;
      }
    };

    if (retryOptions && retryOptions.retries && retryOptions.retries > 0) {
      return retry(performRequest, {
        retries: retryOptions.retries,
        delay: retryOptions.delay ?? this.retryDelay,
      });
    }

    return performRequest();
  }

  async createConnection(
    organizationId: string,
    input: CreateEmailConnectionInput
  ): Promise<EmailConnection> {
    this.log.debug('Creating email connection', { organizationId, type: input.type });

    const validatedInput = validateCreateInput(input);

    const data = await this.makeRequest<ConnectionResponse>(
      `/api/organizations/${organizationId}/email-connections`,
      {
        method: 'POST',
        body: JSON.stringify(validatedInput),
      },
      { retries: this.retries, delay: this.retryDelay }
    );

    this.log.debug('Email connection created', { connectionId: data.connection.id });
    return data.connection;
  }

  async getConnection(organizationId: string): Promise<EmailConnection | null> {
    this.log.debug('Fetching email connection', { organizationId });

    try {
      const data = await this.makeRequest<ConnectionResponse>(
        `/api/organizations/${organizationId}/email-connections`,
        {
          method: 'GET',
        }
      );
      return data.connection;
    } catch (error) {
      if (error instanceof EmailConnectionError && error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  async updateConnection(
    organizationId: string,
    connectionId: string,
    input: UpdateEmailConnectionInput
  ): Promise<EmailConnection> {
    this.log.debug('Updating email connection', { organizationId, connectionId });

    const validatedInput = validateUpdateInput(input);

    const data = await this.makeRequest<ConnectionResponse>(
      `/api/organizations/${organizationId}/email-connections/${connectionId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(validatedInput),
      },
      { retries: this.retries, delay: this.retryDelay }
    );

    this.log.debug('Email connection updated', { connectionId });
    return data.connection;
  }

  async deleteConnection(organizationId: string, connectionId: string): Promise<void> {
    this.log.debug('Deleting email connection', { organizationId, connectionId });

    await this.makeRequest<void>(
      `/api/organizations/${organizationId}/email-connections/${connectionId}`,
      {
        method: 'DELETE',
      }
    );

    this.log.debug('Email connection deleted', { connectionId });
  }

  async testConnection(organizationId: string, connectionId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    this.log.debug('Testing email connection', { organizationId, connectionId });

    return this.makeRequest<TestConnectionResponse>(
      `/api/organizations/${organizationId}/email-connections/${connectionId}/test`,
      {
        method: 'POST',
      },
      { retries: this.retries, delay: this.retryDelay }
    );
  }

  async initiateOAuth(organizationId: string, provider: 'gmail' | 'microsoft'): Promise<{
    authUrl: string;
    state: string;
  }> {
    this.log.debug('Initiating OAuth flow', { organizationId, provider });

    try {
      return await this.makeRequest<OAuthInitiateResponse>(
        `/api/organizations/${organizationId}/email-connections/oauth/initiate`,
        {
          method: 'POST',
          body: JSON.stringify({ provider }),
        }
      );
    } catch (error) {
      throw new OAuthError(
        `Failed to initiate OAuth flow: ${error instanceof Error ? error.message : String(error)}`,
        provider,
        'initiate',
        error instanceof Error ? error : undefined
      );
    }
  }
}
