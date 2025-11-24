import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { EmailFilters } from '../types/index.js';
import { useState } from 'react';
import { FilterConfig } from './FilterConfig';

interface WebhookSetupProps {
  organizationId: string;
  webhookUrl: string | null;
  webhookSecret: string | null;
  filters: EmailFilters;
  onGenerateWebhook: () => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onRegenerateSecret: () => Promise<void>;
  onTest: () => Promise<void>;
  isLoading?: boolean;
}

export function WebhookSetup({
  organizationId: _organizationId,
  webhookUrl,
  webhookSecret,
  filters,
  onGenerateWebhook,
  onUpdateFilters,
  onRegenerateSecret,
  onTest,
  isLoading = false,
}: WebhookSetupProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const copyUrl = async () => {
    if (webhookUrl) {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const copySecret = async () => {
    if (webhookSecret) {
      await navigator.clipboard.writeText(webhookSecret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  };

  if (!webhookUrl) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Webhook integration</h2>
          <p className="text-muted-foreground">
            Generate a webhook URL for custom email integrations
          </p>
        </div>
        <Button onClick={() => void onGenerateWebhook()} disabled={isLoading} className="w-full">
          {isLoading ? 'Generating...' : 'Generate webhook URL'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Webhook integration</h2>
        <p className="text-muted-foreground">
          Send emails as JSON POST requests to your webhook URL
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your webhook URL</CardTitle>
          <CardDescription>
            POST email data to this URL to process statements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <div className="flex gap-2">
              <Input value={webhookUrl} readOnly className="font-mono text-sm" />
              <Button onClick={() => void copyUrl()} variant="outline" type="button">
                {copiedUrl ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          {webhookSecret && (
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="flex gap-2">
                <Input value={webhookSecret} readOnly className="font-mono text-sm" />
                <Button onClick={() => void copySecret()} variant="outline" type="button">
                  {copiedSecret ? 'Copied!' : 'Copy'}
                </Button>
                <Button onClick={() => void onRegenerateSecret()} variant="outline" type="button">
                  Regenerate
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Expected Payload</Label>
            <pre className="p-4 bg-muted rounded text-xs overflow-x-auto">
              {JSON.stringify(
                {
                  from: 'accounts@supplier.com',
                  subject: 'Monthly Statement',
                  body: 'email body text',
                  attachments: [
                    {
                      filename: 'statement.pdf',
                      content: 'base64_encoded_content',
                      contentType: 'application/pdf',
                    },
                  ],
                },
                null,
                2
              )}
            </pre>
          </div>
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
          Send test request
        </Button>
      </div>
    </div>
  );
}

