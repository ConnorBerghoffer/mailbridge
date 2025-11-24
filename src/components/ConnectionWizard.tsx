import { EmailConnectionType } from '../types/index.js';
import type { EmailConnection, EmailFilters } from '../types/index.js';
import { useState } from 'react';
import { ConnectionMethodSelector } from './ConnectionMethodSelector';
import { DedicatedInbox } from './DedicatedInbox';
import { ForwardingSetup } from './ForwardingSetup';
import { IMAPConnector } from './IMAPConnector';
import { OAuthConnector } from './OAuthConnector';
import { WebhookSetup } from './WebhookSetup';

interface ConnectionWizardProps {
  organizationId: string;
  connection: EmailConnection | null;
  onSelectMethod: (type: EmailConnectionType) => void;
  onOAuthConnect: (type: EmailConnectionType) => Promise<void>;
  onGenerateForwarding: () => Promise<void>;
  onGenerateDedicated: () => Promise<void>;
  onGenerateWebhook: () => Promise<void>;
  onUpdateIMAP: (config: {
    imapHost: string;
    imapPort: number;
    imapUsername: string;
    imapPassword: string;
    imapFolder: string;
  }) => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onTestConnection: () => Promise<void>;
  onTestEmail: () => Promise<void>;
  onRegenerateSecret: () => Promise<void>;
  isLoading?: boolean;
}

type WizardStep = 'select' | 'configure';

export function ConnectionWizard({
  organizationId,
  connection,
  onSelectMethod,
  onOAuthConnect,
  onGenerateForwarding,
  onGenerateDedicated,
  onGenerateWebhook,
  onUpdateIMAP,
  onUpdateFilters,
  onTestConnection,
  onTestEmail,
  onRegenerateSecret,
  isLoading = false,
}: ConnectionWizardProps) {
  const [step, setStep] = useState<WizardStep>(connection ? 'configure' : 'select');
  const [selectedType, setSelectedType] = useState<EmailConnectionType | null>(
    connection?.type ?? null
  );

  const handleSelectMethod = (type: EmailConnectionType) => {
    setSelectedType(type);
    onSelectMethod(type);
    setStep('configure');
  };

  const handleOAuthConnect = async (type: EmailConnectionType) => {
    await onOAuthConnect(type);
  };

  const getConnectedEmail = (): string | null => {
    if (
      connection?.type === EmailConnectionType.OAUTH_GMAIL ||
      connection?.type === EmailConnectionType.OAUTH_OUTLOOK
    ) {
      return connection.imapUsername ?? null;
    }
    return null;
  };

  if (step === 'select') {
    return <ConnectionMethodSelector onSelect={handleSelectMethod} />;
  }

  if (!selectedType && !connection) {
    return null;
  }

  const connectionType = connection?.type ?? selectedType;

  if (
    connectionType === EmailConnectionType.OAUTH_GMAIL ||
    connectionType === EmailConnectionType.OAUTH_OUTLOOK
  ) {
    return (
      <OAuthConnector
        organizationId={organizationId}
        type={connectionType}
        connectedEmail={getConnectedEmail()}
        connection={connection ? {
          id: connection.id,
          status: connection.status,
          lastSyncAt: connection.lastSyncAt,
          lastError: connection.lastError,
        } : null}
        filters={connection?.filters as EmailFilters}
        onConnect={() => handleOAuthConnect(connectionType)}
        onUpdateFilters={onUpdateFilters}
        onTest={onTestConnection}
        isLoading={isLoading}
      />
    );
  }

  if (connectionType === EmailConnectionType.FORWARDING) {
    return (
      <ForwardingSetup
        organizationId={organizationId}
        connectionId={connection?.id}
        inboundAddress={connection?.inboundAddress ?? null}
        filters={connection?.filters as EmailFilters}
        onGenerateAddress={onGenerateForwarding}
        onUpdateFilters={onUpdateFilters}
        onTestEmail={onTestEmail}
        isLoading={isLoading}
      />
    );
  }

  if (connectionType === EmailConnectionType.DEDICATED) {
    return (
      <DedicatedInbox
        organizationId={organizationId}
        connectionId={connection?.id}
        inboundAddress={connection?.inboundAddress ?? null}
        filters={connection?.filters as EmailFilters}
        onGenerateAddress={onGenerateDedicated}
        onUpdateFilters={onUpdateFilters}
        onTestEmail={onTestEmail}
        isLoading={isLoading}
      />
    );
  }

  if (connectionType === EmailConnectionType.IMAP) {
    return (
      <IMAPConnector
        organizationId={organizationId}
        imapHost={connection?.imapHost ?? null}
        imapPort={connection?.imapPort ?? null}
        imapUsername={connection?.imapUsername ?? null}
        imapPassword={connection?.imapPassword ?? null}
        imapFolder={connection?.imapFolder ?? null}
        filters={connection?.filters as EmailFilters}
        onUpdate={onUpdateIMAP}
        onUpdateFilters={onUpdateFilters}
        onTest={onTestConnection}
        isLoading={isLoading}
      />
    );
  }

  if (connectionType === EmailConnectionType.WEBHOOK) {
    return (
      <WebhookSetup
        organizationId={organizationId}
        webhookUrl={connection?.webhookUrl ?? null}
        webhookSecret={connection?.webhookSecret ?? null}
        filters={connection?.filters as EmailFilters}
        onGenerateWebhook={onGenerateWebhook}
        onUpdateFilters={onUpdateFilters}
        onRegenerateSecret={onRegenerateSecret}
        onTest={onTestEmail}
        isLoading={isLoading}
      />
    );
  }

  return null;
}

