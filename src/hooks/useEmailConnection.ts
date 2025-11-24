import type { EmailConnection, ConnectionStats } from '../types/index.js';
import { ConnectionStatus } from '../types/index.js';
import { useEffect, useState } from 'react';

interface UseEmailConnectionOptions {
  organizationId: string;
  pollInterval?: number;
}

interface UseEmailConnectionResult {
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
}: UseEmailConnectionOptions): UseEmailConnectionResult {
  const [connection, setConnection] = useState<EmailConnection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchConnection = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const apiUrl = typeof window !== 'undefined' 
        ? (((import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL) ?? 'https://localhost:4000')
        : 'https://localhost:4000';
      
      const response = await fetch(
        `${apiUrl}/api/organizations/${organizationId}/email-connections`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch email connection');
      }

      const data = (await response.json()) as { connection: EmailConnection };
      setConnection(data.connection);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchConnection();

    if (pollInterval > 0) {
      const interval = setInterval(() => {
        void fetchConnection();
      }, pollInterval);

      return () => clearInterval(interval);
    }
  }, [organizationId, pollInterval]);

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

