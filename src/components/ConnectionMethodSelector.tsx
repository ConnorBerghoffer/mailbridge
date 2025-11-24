import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmailConnectionType } from '../types/index.js';
import { ConnectionTypeGuide } from './ConnectionTypeGuide';

interface ConnectionMethod {
  type: EmailConnectionType;
  title: string;
  description: string;
  features: string[];
}

interface ConnectionMethodSelectorProps {
  onSelect: (type: EmailConnectionType) => void;
}

const connectionMethods: ConnectionMethod[] = [
  {
    type: EmailConnectionType.OAUTH_GMAIL,
    title: 'Gmail / Google Workspace',
    description: 'Connect your Gmail account with secure OAuth',
    features: ['Most secure', 'Read-only access', 'Automatic sync'],
  },
  {
    type: EmailConnectionType.OAUTH_OUTLOOK,
    title: 'Microsoft Outlook / 365',
    description: 'Connect your Outlook account with secure OAuth',
    features: ['Read-only access', 'Automatic sync', 'Enterprise ready'],
  },
  {
    type: EmailConnectionType.FORWARDING,
    title: 'Email Forwarding',
    description: 'Forward emails to our unique address',
    features: ['Works with any provider', 'Simple setup', 'No password needed'],
  },
  {
    type: EmailConnectionType.DEDICATED,
    title: 'Dedicated Inbox',
    description: 'Get your own statement inbox address',
    features: ['No forwarding needed', 'Update your suppliers', 'Clean setup'],
  },
  {
    type: EmailConnectionType.IMAP,
    title: 'IMAP Connection',
    description: 'Connect any email account via IMAP',
    features: ['Universal compatibility', 'Manual configuration', 'App password required'],
  },
  {
    type: EmailConnectionType.WEBHOOK,
    title: 'Webhook (Advanced)',
    description: 'Custom integration for automation tools',
    features: ['Developer-friendly', 'Most flexible', 'API-based'],
  },
];

export function ConnectionMethodSelector({ onSelect }: ConnectionMethodSelectorProps) {
  const [showGuide, setShowGuide] = useState(false);
  const [selectedType, setSelectedType] = useState<EmailConnectionType | null>(null);

  const handleSelect = (type: EmailConnectionType): void => {
    setSelectedType(type);
    onSelect(type);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Choose how you want to receive statements</h2>
        <p className="text-muted-foreground">
          Select the connection method that works best for your setup
        </p>
        <Button
          variant="link"
          onClick={() => {
            setShowGuide(!showGuide);
          }}
          className="p-0 h-auto mt-2"
        >
          {showGuide ? 'Hide comparison guide' : 'Compare connection types'}
        </Button>
      </div>

      {showGuide && (
        <ConnectionTypeGuide
          selectedType={selectedType ?? undefined}
          onSelectType={handleSelect}
          onDismiss={() => {
            setShowGuide(false);
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {connectionMethods.map((method) => (
          <Card key={method.type} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">{method.title}</CardTitle>
              <CardDescription>{method.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-1 text-sm text-muted-foreground">
                {method.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => onSelect(method.type)}
                className="w-full"
                variant={method.type === EmailConnectionType.OAUTH_GMAIL ? 'default' : 'outline'}
              >
                {method.type === EmailConnectionType.OAUTH_GMAIL && 'Connect Gmail'}
                {method.type === EmailConnectionType.OAUTH_OUTLOOK && 'Connect Outlook'}
                {method.type === EmailConnectionType.FORWARDING && 'Set up forwarding'}
                {method.type === EmailConnectionType.DEDICATED && 'Get inbox address'}
                {method.type === EmailConnectionType.IMAP && 'Configure IMAP'}
                {method.type === EmailConnectionType.WEBHOOK && 'Get webhook URL'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

