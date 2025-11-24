import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

interface TestEmailSenderProps {
  connectionId: string;
  organizationId: string;
  connectionType: string;
  forwardingAddress?: string | null;
  onTestComplete?: (success: boolean) => void;
}

interface TestResult {
  success: boolean;
  message: string;
  emailId?: string;
}

export function TestEmailSender({
  connectionId,
  organizationId,
  connectionType,
  forwardingAddress,
  onTestComplete,
}: TestEmailSenderProps) {
  const [isSending, setIsSending] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [fromEmail, setFromEmail] = useState('test@supplier.com');
  const [subject, setSubject] = useState('Test Statement');

  const handleSendTest = async (): Promise<void> => {
    setIsSending(true);
    setTestResult(null);

    try {
      const apiUrl =
        (typeof window !== 'undefined' &&
          ((import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ??
            'https://localhost:4000')) ??
        'https://localhost:4000';

      let response: Response;

      if (connectionType === 'WEBHOOK') {
        response = await fetch(
          `${apiUrl}/api/organizations/${organizationId}/email-connections/${connectionId}/webhook/test`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              from: fromEmail,
              subject,
              body: 'This is a test email to verify your connection is working.',
            }),
          }
        );
      } else if (connectionType === 'FORWARDING' || connectionType === 'DEDICATED') {
        if (!forwardingAddress) {
          setTestResult({
            success: false,
            message: 'Forwarding address not available',
          });
          setIsSending(false);
          return;
        }

        response = await fetch(
          `${apiUrl}/api/organizations/${organizationId}/email-connections/${connectionId}/test-email`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              to: forwardingAddress,
              from: fromEmail,
              subject,
            }),
          }
        );
      } else {
        setTestResult({
          success: false,
          message: 'Test email not available for this connection type',
        });
        setIsSending(false);
        return;
      }

      if (!response.ok) {
        const error = (await response.json()) as { error?: string; message?: string };
        throw new Error(error.error ?? error.message ?? 'Failed to send test email');
      }

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        emailId?: string;
      };

      const success = result.success ?? response.ok;
      const message =
        result.message ??
        (success
          ? 'Test email sent successfully! Check your inbox or connection status.'
          : 'Test email failed');

      setTestResult({
        success,
        message,
        emailId: result.emailId,
      });

      onTestComplete?.(success);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to send test email';
      setTestResult({
        success: false,
        message: errorMessage,
      });
      onTestComplete?.(false);
    } finally {
      setIsSending(false);
    }
  };

  if (connectionType !== 'FORWARDING' && connectionType !== 'DEDICATED' && connectionType !== 'WEBHOOK') {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Send Test Email</CardTitle>
        <CardDescription>
          Send a test email to verify your connection is working correctly
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="test-from-email">From Email</Label>
          <Input
            id="test-from-email"
            type="email"
            value={fromEmail}
            onChange={(e) => {
              setFromEmail(e.target.value);
            }}
            placeholder="test@supplier.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="test-subject">Subject</Label>
          <Input
            id="test-subject"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
            }}
            placeholder="Test Statement"
          />
        </div>

        {forwardingAddress && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-1">Sending to:</p>
            <p className="text-sm font-mono text-muted-foreground">{forwardingAddress}</p>
          </div>
        )}

        <Button
          onClick={() => {
            void handleSendTest();
          }}
          disabled={isSending}
          className="w-full"
        >
          {isSending ? 'Sending...' : 'Send Test Email'}
        </Button>

        {testResult && (
          <div
            className={`p-3 rounded-lg flex items-start gap-2 ${
              testResult.success
                ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800'
                : 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800'
            }`}
          >
            {testResult.success ? (
              <CheckCircleIcon className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircleIcon className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p
                className={`text-sm font-medium ${
                  testResult.success
                    ? 'text-green-900 dark:text-green-100'
                    : 'text-red-900 dark:text-red-100'
                }`}
              >
                {testResult.success ? 'Success' : 'Error'}
              </p>
              <p
                className={`text-sm ${
                  testResult.success
                    ? 'text-green-800 dark:text-green-200'
                    : 'text-red-800 dark:text-red-200'
                }`}
              >
                {testResult.message}
              </p>
              {testResult.emailId && (
                <p className="text-xs text-muted-foreground mt-1">
                  Email ID: {testResult.emailId}
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

