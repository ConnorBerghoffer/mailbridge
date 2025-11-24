import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';

interface EmailProvider {
  name: string;
  steps: string[];
  link?: string;
}

const PROVIDER_GUIDES: EmailProvider[] = [
  {
    name: 'Gmail',
    steps: [
      'Open Gmail and click the gear icon → See all settings',
      'Go to the "Filters and Blocked Addresses" tab',
      'Click "Create a new filter"',
      'Enter your filter criteria (e.g., From: statements@vendor.com)',
      'Click "Create filter"',
      'Check "Forward it to:" and enter your forwarding address',
      'Click "Create filter" to save',
    ],
    link: 'https://support.google.com/mail/answer/6579',
  },
  {
    name: 'Outlook / Office 365',
    steps: [
      'Go to outlook.office.com and click the gear icon',
      'Select "View all Outlook settings"',
      'Go to "Mail" → "Rules"',
      'Click "Add new rule"',
      'Set conditions (e.g., From contains: vendor@example.com)',
      'Add action: "Forward the message to" and enter your forwarding address',
      'Click "Save"',
    ],
    link: 'https://support.microsoft.com/en-us/office/use-rules-to-manage-your-email-messages-24b23683-52e0-4b8f-a695-12e0c5864150',
  },
  {
    name: 'Apple Mail (macOS)',
    steps: [
      'Open Mail app and go to Mail → Settings → Rules',
      'Click the "+" button to create a new rule',
      'Set conditions (e.g., From contains: vendor@example.com)',
      'Add action: "Forward Message" and enter your forwarding address',
      'Click "OK" to save',
    ],
  },
  {
    name: 'Yahoo Mail',
    steps: [
      'Go to mail.yahoo.com and click Settings → More Settings',
      'Go to "Filters" → "Add new filters"',
      'Set filter name and conditions',
      'Select "Forward to" and enter your forwarding address',
      'Click "Save"',
    ],
    link: 'https://help.yahoo.com/kb/SLN28256.html',
  },
  {
    name: 'Other Providers',
    steps: [
      'Look for "Filters", "Rules", or "Forwarding" in your email settings',
      'Create a rule that matches incoming statement emails',
      'Set the action to forward to your forwarding address',
      'Save the rule',
      'Test by sending yourself a test email',
    ],
  },
];

interface ForwardingSetupGuideProps {
  forwardingAddress: string;
  onDismiss?: () => void;
}

export function ForwardingSetupGuide({
  forwardingAddress,
  onDismiss: _onDismiss,
}: ForwardingSetupGuideProps) {
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null);

  const toggleProvider = (provider: string): void => {
    setExpandedProvider(expandedProvider === provider ? null : provider);
  };

  return (
    <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20">
      <CardHeader>
        <CardTitle className="text-lg">How to Set Up Email Forwarding</CardTitle>
        <CardDescription>
          Follow these steps to forward emails from your email provider to:{' '}
          <span className="font-mono text-sm">{forwardingAddress}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {PROVIDER_GUIDES.map((provider) => {
            const isExpanded = expandedProvider === provider.name;

            return (
              <div key={provider.name} className="border rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    toggleProvider(provider.name);
                  }}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-muted transition-colors"
                >
                  <span className="font-medium">{provider.name}</span>
                  {isExpanded ? (
                    <ChevronUpIcon className="w-5 h-5" />
                  ) : (
                    <ChevronDownIcon className="w-5 h-5" />
                  )}
                </button>

                {isExpanded && (
                  <div className="p-3 pt-0 space-y-3 border-t">
                    <ol className="space-y-2 text-sm">
                      {provider.steps.map((step, index) => (
                        <li key={index} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </span>
                          <span className="flex-1 pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>

                    {provider.link && (
                      <div className="pt-2">
                        <a
                          href={provider.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          View official {provider.name} documentation →
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-muted rounded-lg">
          <p className="text-sm font-medium mb-2">What happens next?</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Emails forwarded to this address are automatically processed</li>
            <li>• PDF attachments are extracted and stored as statements</li>
            <li>• Processing typically starts within 1-2 minutes of forwarding</li>
            <li>• You can monitor incoming emails in the Inbox page</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

