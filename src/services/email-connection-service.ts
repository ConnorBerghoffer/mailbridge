import type {
  CreateEmailConnectionInput,
  EmailConnection,
  UpdateEmailConnectionInput,
} from '../types/index.js';

interface ApiErrorResponse {
  error?: string;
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

export class EmailConnectionService {
  private baseUrl: string;

  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
  }

  async createConnection(
    organizationId: string,
    input: CreateEmailConnectionInput
  ): Promise<EmailConnection> {
    const response = await fetch(`${this.baseUrl}/api/organizations/${organizationId}/email-connections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({ error: 'Failed to create connection' }))) as ApiErrorResponse;
      throw new Error(error.error ?? 'Failed to create email connection');
    }

    const data = (await response.json()) as ConnectionResponse;
    return data.connection;
  }

  async getConnection(organizationId: string): Promise<EmailConnection | null> {
    const response = await fetch(
      `${this.baseUrl}/api/organizations/${organizationId}/email-connections`,
      {
        credentials: 'include',
      }
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch email connection');
    }

    const data = (await response.json()) as ConnectionResponse;
    return data.connection;
  }

  async updateConnection(
    organizationId: string,
    connectionId: string,
    input: UpdateEmailConnectionInput
  ): Promise<EmailConnection> {
    const response = await fetch(
      `${this.baseUrl}/api/organizations/${organizationId}/email-connections/${connectionId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(input),
      }
    );

    if (!response.ok) {
      const error = (await response.json().catch(() => ({ error: 'Failed to update connection' }))) as ApiErrorResponse;
      throw new Error(error.error ?? 'Failed to update email connection');
    }

    const data = (await response.json()) as ConnectionResponse;
    return data.connection;
  }

  async deleteConnection(organizationId: string, connectionId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}/api/organizations/${organizationId}/email-connections/${connectionId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete email connection');
    }
  }

  async testConnection(organizationId: string, connectionId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await fetch(
      `${this.baseUrl}/api/organizations/${organizationId}/email-connections/${connectionId}/test`,
      {
        method: 'POST',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = (await response.json().catch(() => ({ error: 'Test failed' }))) as ApiErrorResponse;
      throw new Error(error.error ?? 'Connection test failed');
    }

    return (await response.json()) as TestConnectionResponse;
  }

  async initiateOAuth(organizationId: string, provider: 'gmail' | 'microsoft'): Promise<{
    authUrl: string;
    state: string;
  }> {
    const response = await fetch(
      `${this.baseUrl}/api/organizations/${organizationId}/email-connections/oauth/initiate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ provider }),
      }
    );

    if (!response.ok) {
      const error = (await response.json().catch(() => ({ error: 'Failed to initiate OAuth' }))) as ApiErrorResponse;
      throw new Error(error.error ?? 'Failed to initiate OAuth flow');
    }

    return (await response.json()) as OAuthInitiateResponse;
  }
}

