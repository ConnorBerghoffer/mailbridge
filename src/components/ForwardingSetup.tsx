import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { EmailFilters } from '../types/index.js';
import { useState } from 'react';
import { FilterConfig } from './FilterConfig';
import { ForwardingSetupGuide } from './ForwardingSetupGuide';
import { TestEmailSender } from './TestEmailSender';
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';

interface ForwardingSetupProps {
  organizationId: string;
  connectionId?: string;
  inboundAddress: string | null;
  filters: EmailFilters;
  onGenerateAddress: () => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onTestEmail: () => Promise<void>;
  isLoading?: boolean;
}

export function ForwardingSetup({
  organizationId,
  connectionId,
  inboundAddress,
  filters,
  onGenerateAddress,
  onUpdateFilters,
  onTestEmail,
  isLoading = false,
}: ForwardingSetupProps) {
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    if (inboundAddress) {
      await navigator.clipboard.writeText(inboundAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!inboundAddress) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Set up email forwarding</h2>
          <p className="text-muted-foreground">
            Generate a unique forwarding address for your organization
          </p>
        </div>
        <Button onClick={() => void onGenerateAddress()} disabled={isLoading} className="w-full">
          {isLoading ? 'Generating...' : 'Generate forwarding address'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Set up email forwarding</h2>
        <p className="text-muted-foreground">
          Forward emails to our address and we'll process them automatically
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your unique forwarding address</CardTitle>
          <CardDescription>
            Use this address when setting up auto-forwarding rules in your email provider
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input value={inboundAddress} readOnly className="font-mono flex-1" />
            <Button
              onClick={() => {
                void copyAddress();
              }}
              variant="outline"
              type="button"
              className="flex items-center gap-2"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="w-4 h-4" />
                  Copy
                </>
              )}
            </Button>
          </div>

          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">What to do next:</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Copy the address above</li>
              <li>Set up forwarding rules in your email provider</li>
              <li>Emails forwarded here will be processed automatically</li>
              <li>Processing starts within 1-2 minutes of forwarding</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <ForwardingSetupGuide forwardingAddress={inboundAddress} />

      {connectionId && (
        <TestEmailSender
          connectionId={connectionId}
          organizationId={organizationId}
          connectionType="FORWARDING"
          forwardingAddress={inboundAddress}
        />
      )}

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
        <Button onClick={() => void onTestEmail()} variant="outline" disabled={isLoading}>
          Send test email
        </Button>
      </div>
    </div>
  );
}

