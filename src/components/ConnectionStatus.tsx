import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmailConnectionType, ConnectionStatus as ConnectionStatusType } from '../types/index.js';
import type { EmailConnection, ReceivedEmail } from '../types/index.js';

interface ConnectionStatusProps {
  connection: EmailConnection;
  recentEmails: ReceivedEmail[];
  onEditFilters: () => void;
  onTestConnection: () => Promise<void>;
  onViewActivity: () => void;
  isLoading?: boolean;
}

export function ConnectionStatus({
  connection,
  recentEmails,
  onEditFilters,
  onTestConnection,
  onViewActivity,
  isLoading = false,
}: ConnectionStatusProps) {
  const getStatusColor = (status: ConnectionStatusType) => {
    switch (status) {
      case ConnectionStatusType.ACTIVE:
        return 'bg-green-500';
      case ConnectionStatusType.PAUSED:
        return 'bg-yellow-500';
      case ConnectionStatusType.ERROR:
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: ConnectionStatusType) => {
    switch (status) {
      case ConnectionStatusType.ACTIVE:
        return 'Connected';
      case ConnectionStatusType.PAUSED:
        return 'Paused';
      case ConnectionStatusType.ERROR:
        return 'Error';
      default:
        return 'Unknown';
    }
  };

  const getEmailStatusIcon = (status: string) => {
    switch (status) {
      case 'PROCESSED':
        return '✓';
      case 'SKIPPED':
        return '⚠';
      case 'FAILED':
        return '✗';
      default:
        return '⏳';
    }
  };

  const skippedCount =
    connection.emailsReceived - connection.emailsProcessed - connection.emailsFailed;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Email connection active</h2>
        <p className="text-muted-foreground">Monitor your email connection status and activity</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connection Status</CardTitle>
          <CardDescription>
            {connection.type === EmailConnectionType.OAUTH_GMAIL && 'Gmail'}
            {connection.type === EmailConnectionType.OAUTH_OUTLOOK && 'Outlook'}
            {connection.type === EmailConnectionType.FORWARDING && 'Email Forwarding'}
            {connection.type === EmailConnectionType.DEDICATED && 'Dedicated Inbox'}
            {connection.type === EmailConnectionType.IMAP && 'IMAP'}
            {connection.type === EmailConnectionType.WEBHOOK && 'Webhook'}
            {connection.inboundAddress && ` (${connection.inboundAddress})`}
            {connection.imapUsername && ` (${connection.imapUsername})`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(connection.status)}`} />
            <span className="text-sm font-medium">{getStatusLabel(connection.status)}</span>
          </div>

          {connection.lastSyncAt && (
            <div className="text-sm text-muted-foreground">
              Last check: {new Date(connection.lastSyncAt).toLocaleString()}
            </div>
          )}

          {connection.lastError && (
            <div className="p-3 bg-destructive/10 border border-destructive rounded text-sm text-destructive">
              {connection.lastError}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Email processing statistics</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl font-semibold">{connection.emailsReceived}</div>
              <div className="text-sm text-muted-foreground">Emails received</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-green-600">
                {connection.emailsProcessed}
              </div>
              <div className="text-sm text-muted-foreground">Processed</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-yellow-600">{skippedCount}</div>
              <div className="text-sm text-muted-foreground">Skipped</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-red-600">
                {connection.emailsFailed}
              </div>
              <div className="text-sm text-muted-foreground">Failed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {recentEmails.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Emails</CardTitle>
            <CardDescription>Latest email processing activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentEmails.map((email) => (
                <div
                  key={email.id}
                  className="flex items-center justify-between p-3 border rounded"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{email.from}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(email.receivedAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">{email.subject}</div>
                  </div>
                  <div className="text-sm">{getEmailStatusIcon(email.status)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        <Button onClick={onEditFilters} variant="outline" disabled={isLoading}>
          Edit filters
        </Button>
        <Button
          onClick={() => {
            void onTestConnection();
          }}
          variant="outline"
          disabled={isLoading}
        >
          Test connection
        </Button>
        <Button onClick={onViewActivity} variant="outline" disabled={isLoading}>
          View all activity
        </Button>
      </div>
    </div>
  );
}

