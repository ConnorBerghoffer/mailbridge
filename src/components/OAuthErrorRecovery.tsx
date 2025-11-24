import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

interface OAuthErrorRecoveryProps {
  connectionType: string;
  errorMessage: string;
  onReconnect: () => Promise<void>;
  onDismiss?: () => void;
}

export function OAuthErrorRecovery({
  connectionType,
  errorMessage,
  onReconnect,
  onDismiss,
}: OAuthErrorRecoveryProps) {
  const [isReconnecting, setIsReconnecting] = useState(false);

  const providerName =
    connectionType === 'OAUTH_GMAIL' ? 'Gmail' : 'Outlook';

  const handleReconnect = async (): Promise<void> => {
    setIsReconnecting(true);
    try {
      await onReconnect();
    } finally {
      setIsReconnecting(false);
    }
  };

  const isTokenExpired =
    errorMessage.toLowerCase().includes('token') ||
    errorMessage.toLowerCase().includes('expired') ||
    errorMessage.toLowerCase().includes('refresh') ||
    errorMessage.toLowerCase().includes('authentication');

  if (!isTokenExpired) {
    return null;
  }

  return (
    <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <ExclamationTriangleIcon className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <CardTitle className="text-base">Connection Token Expired</CardTitle>
              <CardDescription>
                Your {providerName} connection needs to be reauthorized
              </CardDescription>
            </div>
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Dismiss"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium">What happened?</p>
          <p className="text-sm text-muted-foreground">
            OAuth tokens expire for security reasons. This is normal and happens
            periodically. You need to reconnect your {providerName} account to
            continue syncing emails.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">How to fix:</p>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside ml-2">
            <li>Click "Reconnect {providerName}" below</li>
            <li>You'll be redirected to {providerName} to authorize</li>
            <li>Grant read-only access to your email</li>
            <li>You'll be redirected back and syncing will resume</li>
          </ol>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => {
              void handleReconnect();
            }}
            disabled={isReconnecting}
            className="flex-1"
          >
            {isReconnecting ? (
              <>
                <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                Reconnecting...
              </>
            ) : (
              <>
                <ArrowPathIcon className="w-4 h-4 mr-2" />
                Reconnect {providerName}
              </>
            )}
          </Button>
        </div>

        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> Reconnecting only grants read-only access. We
            cannot send emails or modify your account settings.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

