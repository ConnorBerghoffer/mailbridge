import { useEffect, useState } from 'react';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

interface ConnectionForHealth {
  id: string;
  status: string;
  lastSyncAt: Date | string | null;
  lastError: string | null;
  lastHealthCheckAt?: Date | string | null;
}

interface ConnectionHealthBadgeProps {
  connection: ConnectionForHealth;
  organizationId: string;
  showDetails?: boolean;
}

interface HealthStatus {
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  message: string;
  lastCheck: Date | null;
}

export function ConnectionHealthBadge({
  connection,
  organizationId: _organizationId,
  showDetails = false,
}: ConnectionHealthBadgeProps) {
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);

  useEffect(() => {
    const calculateHealth = (): HealthStatus => {
      const errorMessage = connection.lastError
        ? typeof connection.lastError === 'string'
          ? connection.lastError
          : String(connection.lastError)
        : null;

      const lastCheckDate = connection.lastHealthCheckAt
        ? connection.lastHealthCheckAt instanceof Date
          ? connection.lastHealthCheckAt
          : new Date(String(connection.lastHealthCheckAt))
        : null;

      if (connection.status === 'ERROR') {
        return {
          status: 'error',
          message: errorMessage ?? 'Connection error',
          lastCheck: lastCheckDate,
        };
      }

      if (connection.status === 'PAUSED') {
        return {
          status: 'warning',
          message: 'Connection is paused',
          lastCheck: lastCheckDate,
        };
      }

      if (errorMessage) {
        return {
          status: 'warning',
          message: errorMessage,
          lastCheck: lastCheckDate,
        };
      }

      if (connection.lastSyncAt) {
        const lastSync =
          connection.lastSyncAt instanceof Date
            ? connection.lastSyncAt
            : new Date(connection.lastSyncAt);
        const now = new Date();
        const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);

        if (hoursSinceSync > 24) {
          return {
            status: 'warning',
            message: 'No sync in over 24 hours',
            lastCheck: connection.lastHealthCheckAt
              ? new Date(connection.lastHealthCheckAt)
              : null,
          };
        }

        if (hoursSinceSync > 6) {
          return {
            status: 'warning',
            message: 'No recent sync activity',
            lastCheck: connection.lastHealthCheckAt
              ? new Date(connection.lastHealthCheckAt)
              : null,
          };
        }
      }

      if (connection.status === 'ACTIVE') {
        return {
          status: 'healthy',
          message: 'Connection is healthy',
          lastCheck: connection.lastHealthCheckAt
            ? connection.lastHealthCheckAt instanceof Date
              ? connection.lastHealthCheckAt
              : new Date(connection.lastHealthCheckAt)
            : null,
        };
      }

      return {
        status: 'unknown',
        message: 'Status unknown',
        lastCheck: connection.lastHealthCheckAt
          ? connection.lastHealthCheckAt instanceof Date
            ? connection.lastHealthCheckAt
            : new Date(connection.lastHealthCheckAt)
          : null,
      };
    };

    setHealthStatus(calculateHealth());
  }, [connection]);

  if (!healthStatus) {
    return null;
  }

  const getIcon = () => {
    switch (healthStatus.status) {
      case 'healthy':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-4 h-4 text-amber-500" />;
      case 'error':
        return <XCircleIcon className="w-4 h-4 text-red-500" />;
      default:
        return <ClockIcon className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getBadgeColor = (): string => {
    switch (healthStatus.status) {
      case 'healthy':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 border-green-300 dark:border-green-700';
      case 'warning':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700';
      case 'error':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium ${getBadgeColor()}`}
      title={showDetails ? healthStatus.message : undefined}
    >
      {getIcon()}
      <span>{healthStatus.message}</span>
    </div>
  );
}

