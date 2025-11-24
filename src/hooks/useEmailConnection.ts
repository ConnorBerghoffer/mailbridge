import type { EmailConnection, ConnectionStats } from '../types/index.js';
import { ConnectionStatus } from '../types/index.js';
import { useEffect, useState, useCallback, useRef } from 'react';
import { EmailConnectionService, type EmailConnectionServiceOptions } from '../services/email-connection-service.js';

export interface UseEmailConnectionOptions {
  organizationId: string;
  pollInterval?: number;
  serviceOptions?: EmailConnectionServiceOptions;
  enabled?: boolean;
  onError?: (error: Error) => void;
  onSuccess?: (connection: EmailConnection) => void;
}

export interface UseEmailConnectionResult {
  connection: EmailConnection | null;
  isConnected: boolean;
  stats: ConnectionStats | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useEmailConnection({
  organizationId,
  pollInterval = 30000,
  serviceOptions,
  enabled = true,
  onError,
  onSuccess,
}: UseEmailConnectionOptions): UseEmailConnectionResult {
  const [connection, setConnection] = useState<EmailConnection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const serviceRef = useRef<EmailConnectionService | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  if (!serviceRef.current) {
    serviceRef.current = new EmailConnectionService(serviceOptions);
  }

  const fetchConnection = useCallback(async () => {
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

      const fetchedConnection = await serviceRef.current!.getConnection(organizationId);
      
      if (fetchedConnection) {
        setConnection(fetchedConnection);
        if (onSuccess) {
          onSuccess(fetchedConnection);
        }
      } else {
        setConnection(null);
      }
    } catch (err) {
      if (abortControllerRef.current?.signal.aborted) {
        return;
      }

      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      if (onError) {
        onError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [organizationId, enabled, onError, onSuccess]);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    void fetchConnection();

    if (pollInterval > 0) {
      const interval = setInterval(() => {
        void fetchConnection();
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
  }, [fetchConnection, pollInterval, enabled]);

  const stats: ConnectionStats | null = connection
    ? {
        emailsReceived: connection.emailsReceived,
        emailsProcessed: connection.emailsProcessed,
        emailsFailed: connection.emailsFailed,
        emailsSkipped:
          connection.emailsReceived -
          connection.emailsProcessed -
          connection.emailsFailed,
        lastSyncAt: connection.lastSyncAt,
        status: connection.status,
      }
    : null;

  return {
    connection,
    isConnected: connection?.status === ConnectionStatus.ACTIVE,
    stats,
    isLoading,
    error,
    refetch: fetchConnection,
  };
}
