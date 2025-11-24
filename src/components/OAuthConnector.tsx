import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { EmailConnectionType, EmailFilters } from '../types/index.js';
import { EmailConnectionType as EmailConnectionTypeEnum } from '../types/index.js';
import { FilterConfig } from './FilterConfig';
import { OAuthErrorRecovery } from './OAuthErrorRecovery';
import { ConnectionStatusIndicator } from './ConnectionStatusIndicator';

interface OAuthConnectorProps {
  organizationId: string;
  type: EmailConnectionType;
  connectedEmail: string | null;
  filters: EmailFilters;
  connection?: {
    id: string;
    status: string;
    lastSyncAt: Date | null;
    lastError: string | null;
  } | null;
  onConnect: () => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onTest: () => Promise<void>;
  isLoading?: boolean;
}

export function OAuthConnector({
  organizationId: _organizationId,
  type,
  connectedEmail,
  filters,
  connection,
  onConnect,
  onUpdateFilters,
  onTest,
  isLoading = false,
}: OAuthConnectorProps) {
  const providerName = type === EmailConnectionTypeEnum.OAUTH_GMAIL ? 'Gmail' : 'Outlook';

  if (!connectedEmail) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Connect your {providerName} account</h2>
          <p className="text-muted-foreground">
            Securely connect your {providerName} account with read-only access
          </p>
        </div>
        <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm font-medium mb-2">What happens when you connect:</p>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside ml-2">
            <li>You'll be redirected to {providerName} to authorize</li>
            <li>Grant read-only access to your email</li>
            <li>You'll be redirected back to this page</li>
            <li>Email syncing will start automatically within 5 minutes</li>
          </ol>
        </div>
        <Button
          onClick={() => {
            void onConnect();
          }}
          disabled={isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? 'Connecting...' : `Connect ${providerName}`}
        </Button>
      </div>
    );
  }

  const hasError = connection?.lastError && connection.status === 'ERROR';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Connected: {connectedEmail}</h2>
        <p className="text-muted-foreground">
          Configure filters to determine which emails are processed
        </p>
      </div>

      {hasError && connection && (
        <OAuthErrorRecovery
          connectionType={type as string}
          errorMessage={connection.lastError ?? ''}
          onReconnect={onConnect}
        />
      )}

      {connection && (
        <ConnectionStatusIndicator
          connection={{
            id: connection.id,
            status: connection.status,
            lastSyncAt: connection.lastSyncAt,
            lastError: connection.lastError,
            type: type,
          }}
          organizationId={_organizationId}
          onRefresh={() => {
            void onTest();
          }}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Connection Status</CardTitle>
          <CardDescription>Your {providerName} account is connected</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm">Connected: {connectedEmail}</span>
          </div>
          {connection?.lastSyncAt && (
            <p className="text-xs text-muted-foreground mt-2">
              Last sync: {new Date(connection.lastSyncAt).toLocaleString()}
            </p>
          )}
        </CardContent>
      </Card>

      <FilterConfig
        filters={filters}
        onUpdate={(newFilters) => {
          void onUpdateFilters(newFilters);
        }}
        onSave={async () => {
          await onUpdateFilters(filters);
        }}
        isLoading={isLoading}
      />

      <div className="flex gap-2">
        <Button onClick={() => void onTest()} variant="outline" disabled={isLoading}>
          Test connection
        </Button>
      </div>
    </div>
  );
}

