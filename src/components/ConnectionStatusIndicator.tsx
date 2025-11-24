import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

interface ConnectionForStatus {
  id: string;
  status: string;
  lastSyncAt: Date | null;
  lastError: string | null;
  type: string;
}

interface ConnectionStatusIndicatorProps {
  connection: ConnectionForStatus;
  organizationId: string;
  onRefresh?: () => void;
}

interface SyncStatus {
  isActive: boolean;
  lastSyncAt: Date | null;
  nextSyncAt: Date | null;
  syncFrequency: string;
  isHealthy: boolean;
  errorMessage: string | null;
}

export function ConnectionStatusIndicator({
  connection,
  organizationId: _organizationId,
  onRefresh,
}: ConnectionStatusIndicatorProps) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const calculateSyncStatus = (): SyncStatus => {
      const lastSync = connection.lastSyncAt
        ? connection.lastSyncAt instanceof Date
          ? connection.lastSyncAt
          : new Date(connection.lastSyncAt)
        : null;

      let nextSync: Date | null = null;
      let syncFrequency = '';

      if (connection.type === 'OAUTH_GMAIL' || connection.type === 'OAUTH_OUTLOOK') {
        syncFrequency = 'Every 5 minutes';
        if (lastSync) {
          nextSync = new Date(lastSync.getTime() + 5 * 60 * 1000);
        }
      } else if (connection.type === 'IMAP') {
        syncFrequency = 'Every 15 minutes';
        if (lastSync) {
          nextSync = new Date(lastSync.getTime() + 15 * 60 * 1000);
        }
      } else if (connection.type === 'FORWARDING' || connection.type === 'DEDICATED') {
        syncFrequency = 'Real-time (as emails arrive)';
        nextSync = null;
      } else {
        syncFrequency = 'Manual';
        nextSync = null;
      }

      const lastErrorStr = connection.lastError
        ? typeof connection.lastError === 'string'
          ? connection.lastError
          : String(connection.lastError)
        : null;

      const isHealthy = connection.status === 'ACTIVE' && !lastErrorStr;
      const isActive = connection.status === 'ACTIVE';

      return {
        isActive,
        lastSyncAt: lastSync,
        nextSyncAt: nextSync,
        syncFrequency,
        isHealthy,
        errorMessage: lastErrorStr,
      };
    };

    setSyncStatus(calculateSyncStatus());
    setIsLoading(false);
  }, [connection]);

  const formatTimeAgo = (date: Date | null): string => {
    if (!date) {
      return 'Never';
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    }
    if (diffMins < 60) {
      return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    }
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const formatTimeUntil = (date: Date | null): string => {
    if (!date) {
      return 'N/A';
    }

    const now = new Date();
    const diffMs = date.getTime() - now.getTime();

    if (diffMs < 0) {
      return 'Overdue';
    }

    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) {
      return 'Any moment';
    }
    if (diffMins < 60) {
      return `In ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
    }

    const diffHours = Math.floor(diffMins / 60);
    return `In ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
  };

  if (isLoading || !syncStatus) {
    return null;
  }

  const getStatusIcon = () => {
    if (!syncStatus.isActive) {
      return <XCircleIcon className="w-5 h-5 text-red-500" />;
    }
    if (!syncStatus.isHealthy) {
      return <ExclamationTriangleIcon className="w-5 h-5 text-amber-500" />;
    }
    if (syncStatus.lastSyncAt) {
      return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
    return <ClockIcon className="w-5 h-5 text-muted-foreground" />;
  };

  const getStatusColor = (): string => {
    if (!syncStatus.isActive) {
      return 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20';
    }
    if (!syncStatus.isHealthy) {
      return 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20';
    }
    return 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20';
  };

  return (
    <Card className={getStatusColor()}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {getStatusIcon()}
          <div className="flex-1 space-y-2">
            <div>
              <p className="text-sm font-semibold">Connection Status</p>
              <p className="text-xs text-muted-foreground">
                {syncStatus.isActive
                  ? syncStatus.isHealthy
                    ? 'Active and healthy'
                    : 'Active with issues'
                  : 'Inactive'}
              </p>
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last sync:</span>
                <span className="font-medium">
                  {formatTimeAgo(syncStatus.lastSyncAt)}
                </span>
              </div>

              {syncStatus.nextSyncAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Next sync:</span>
                  <span className="font-medium">
                    {formatTimeUntil(syncStatus.nextSyncAt)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-muted-foreground">Sync frequency:</span>
                <span className="font-medium">{syncStatus.syncFrequency}</span>
              </div>
            </div>

            {syncStatus.errorMessage && (
              <div className="p-2 bg-destructive/10 border border-destructive rounded text-xs text-destructive">
                {syncStatus.errorMessage}
              </div>
            )}

            {onRefresh && (
              <button
                onClick={() => {
                  onRefresh();
                }}
                className="text-xs text-primary hover:underline"
              >
                Refresh status
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

