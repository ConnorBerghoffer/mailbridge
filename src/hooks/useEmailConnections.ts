import type { EmailConnection } from '../types/index.js';
import { useEffect, useState } from 'react';

interface UseEmailConnectionsOptions {
  organizationId: string;
  pollInterval?: number;
}

interface UseEmailConnectionsResult {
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
    return 'https://localhost:4000';
  }
  const env = (import.meta as { env?: { VITE_API_URL?: string } }).env;
  return env?.VITE_API_URL ?? 'https://localhost:4000';
}

export function useEmailConnections({
  organizationId,
  pollInterval = 30000,
}: UseEmailConnectionsOptions): UseEmailConnectionsResult {
  const [connections, setConnections] = useState<EmailConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchConnections = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const apiUrl = getApiUrl();
      
      const response = await fetch(
        `${apiUrl}/api/organizations/${organizationId}/email-connections`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          
          setConnections([]);
          return;
        }
        throw new Error('Failed to fetch email connections');
      }

      const data = (await response.json()) as EmailConnectionsResponse;
      setConnections(data.connections ?? []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setConnections([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchConnections();

    if (pollInterval > 0) {
      const interval = setInterval(() => {
        void fetchConnections();
      }, pollInterval);

      return () => clearInterval(interval);
    }
  }, [organizationId, pollInterval]);

  return {
    connections,
    isLoading,
    error,
    refetch: fetchConnections,
  };
}

