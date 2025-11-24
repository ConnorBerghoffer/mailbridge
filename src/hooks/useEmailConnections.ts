import type { EmailConnection } from '../types/index.js';
import { useEffect, useState, useCallback, useRef } from 'react';
import { EmailConnectionService, type EmailConnectionServiceOptions } from '../services/email-connection-service.js';

export interface UseEmailConnectionsOptions {
  organizationId: string;
  pollInterval?: number;
  serviceOptions?: EmailConnectionServiceOptions;
  enabled?: boolean;
  onError?: (error: Error) => void;
  onSuccess?: (connections: EmailConnection[]) => void;
}

export interface UseEmailConnectionsResult {
  connections: EmailConnection[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

interface EmailConnectionsResponse {
  connections: EmailConnection[];
}

function getApiUrl(): string {
  if (typeof window === 'undefined') {
    return process.env.API_URL ?? '';
  }
  const env = (import.meta as { env?: { VITE_API_URL?: string } }).env;
  return env?.VITE_API_URL ?? '';
}

export function useEmailConnections({
  organizationId,
  pollInterval = 30000,
  serviceOptions,
  enabled = true,
  onError,
  onSuccess,
}: UseEmailConnectionsOptions): UseEmailConnectionsResult {
  const [connections, setConnections] = useState<EmailConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const serviceRef = useRef<EmailConnectionService | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  if (!serviceRef.current) {
    serviceRef.current = new EmailConnectionService({
      ...serviceOptions,
      baseUrl: serviceOptions?.baseUrl ?? getApiUrl(),
    });
  }

  const fetchConnections = useCallback(async () => {
    if (!enabled) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      setIsLoading(true);
      setError(null);

      const apiUrl = serviceOptions?.baseUrl ?? getApiUrl();
      const response = await fetch(
        `${apiUrl}/api/organizations/${organizationId}/email-connections`,
        {
          credentials: 'include',
          signal: abortControllerRef.current.signal,
        }
      );

      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      if (!response.ok) {
        if (response.status === 404) {
          setConnections([]);
          return;
        }
        throw new Error(`Failed to fetch email connections: ${response.statusText}`);
      }

      const data = (await response.json()) as EmailConnectionsResponse;
      const fetchedConnections = data.connections ?? [];
      setConnections(fetchedConnections);
      
      if (onSuccess) {
        onSuccess(fetchedConnections);
      }
    } catch (err) {
      if (abortControllerRef.current?.signal.aborted) {
        return;
      }

      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      setConnections([]);
      if (onError) {
        onError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [organizationId, enabled, serviceOptions, onError, onSuccess]);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    void fetchConnections();

    if (pollInterval > 0) {
      const interval = setInterval(() => {
        void fetchConnections();
      }, pollInterval);

      return () => {
        clearInterval(interval);
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      };
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchConnections, pollInterval, enabled]);

  return {
    connections,
    isLoading,
    error,
    refetch: fetchConnections,
  };
}
