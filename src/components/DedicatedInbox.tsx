import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { EmailFilters } from '../types/index.js';
import { useState } from 'react';
import { FilterConfig } from './FilterConfig';
import { TestEmailSender } from './TestEmailSender';
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';

interface DedicatedInboxProps {
  organizationId: string;
  connectionId?: string;
  inboundAddress: string | null;
  filters: EmailFilters;
  onGenerateAddress: () => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onTestEmail: () => Promise<void>;
  isLoading?: boolean;
}

export function DedicatedInbox({
  organizationId,
  connectionId,
  inboundAddress,
  filters,
  onGenerateAddress,
  onUpdateFilters,
  onTestEmail: _onTestEmail,
  isLoading = false,
}: DedicatedInboxProps) {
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
          <h2 className="text-2xl font-semibold mb-2">Your dedicated statement inbox</h2>
          <p className="text-muted-foreground">
            Get your own inbox address for receiving statements
          </p>
        </div>
        <Button onClick={() => void onGenerateAddress()} disabled={isLoading} className="w-full">
          {isLoading ? 'Generating...' : 'Get inbox address'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Your dedicated statement inbox</h2>
        <p className="text-muted-foreground">
          Give this address to your suppliers for sending statements
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your inbox address</CardTitle>
          <CardDescription>
            Share this address with your suppliers and update billing portals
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
              <li>Share this address with your suppliers</li>
              <li>Update billing portals to send statements here</li>
              <li>Emails sent here will be processed automatically</li>
              <li>Processing starts within 1-2 minutes</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {connectionId && inboundAddress && (
        <TestEmailSender
          connectionId={connectionId}
          organizationId={organizationId}
          connectionType="DEDICATED"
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

    </div>
  );
}

