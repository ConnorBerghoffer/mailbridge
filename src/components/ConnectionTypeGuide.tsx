import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmailConnectionType } from '../types/index.js';
import {
  InformationCircleIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface ConnectionTypeInfo {
  type: EmailConnectionType;
  title: string;
  bestFor: string[];
  pros: string[];
  cons: string[];
  setupTime: string;
  security: string;
}

const CONNECTION_TYPES: ConnectionTypeInfo[] = [
  {
    type: EmailConnectionType.OAUTH_GMAIL,
    title: 'Gmail / Google Workspace',
    bestFor: ['Gmail users', 'Google Workspace accounts', 'Most secure option'],
    pros: [
      'Most secure - uses OAuth, no passwords stored',
      'Automatic sync every few minutes',
      'Read-only access - cannot send emails',
      'No app password needed',
    ],
    cons: ['Requires Google account', 'OAuth setup required'],
    setupTime: '2-3 minutes',
    security: 'Highest - OAuth tokens, encrypted storage',
  },
  {
    type: EmailConnectionType.OAUTH_OUTLOOK,
    title: 'Microsoft Outlook / Office 365',
    bestFor: ['Outlook users', 'Office 365 accounts', 'Enterprise setups'],
    pros: [
      'Secure OAuth authentication',
      'Automatic sync every few minutes',
      'Read-only access',
      'Enterprise-ready',
    ],
    cons: ['Requires Microsoft account', 'OAuth setup required'],
    setupTime: '2-3 minutes',
    security: 'Highest - OAuth tokens, encrypted storage',
  },
  {
    type: EmailConnectionType.FORWARDING,
    title: 'Email Forwarding',
    bestFor: ['Any email provider', 'Simple setup', 'No account access needed'],
    pros: [
      'Works with any email provider',
      'No password required',
      'Simple forwarding rules',
      'No account access needed',
    ],
    cons: [
      'Requires manual forwarding setup',
      'Depends on your email provider',
    ],
    setupTime: '5-10 minutes',
    security: 'High - no account credentials needed',
  },
  {
    type: EmailConnectionType.DEDICATED,
    title: 'Dedicated Inbox',
    bestFor: ['Suppliers sending directly', 'Clean separation', 'No forwarding needed'],
    pros: [
      'Direct email address for suppliers',
      'No forwarding setup needed',
      'Clean inbox separation',
      'Easy to share with vendors',
    ],
    cons: ['Requires updating suppliers', 'New email address'],
    setupTime: '1 minute',
    security: 'High - dedicated address, no credentials',
  },
  {
    type: EmailConnectionType.IMAP,
    title: 'IMAP Connection',
    bestFor: ['Custom email servers', 'Non-Gmail/Outlook providers', 'Advanced users'],
    pros: [
      'Works with any IMAP server',
      'Universal compatibility',
      'Full control over settings',
    ],
    cons: [
      'Requires app password for 2FA',
      'Manual configuration needed',
      'Less secure than OAuth',
    ],
    setupTime: '5-10 minutes',
    security: 'Medium - password stored encrypted',
  },
  {
    type: EmailConnectionType.WEBHOOK,
    title: 'Webhook (Advanced)',
    bestFor: ['Developers', 'Automation tools', 'Custom integrations'],
    pros: [
      'Most flexible',
      'API-based integration',
      'Custom automation possible',
    ],
    cons: [
      'Requires development knowledge',
      'Manual webhook setup',
      'No automatic email sync',
    ],
    setupTime: '15-30 minutes',
    security: 'High - API key authentication',
  },
];

interface ConnectionTypeGuideProps {
  selectedType?: EmailConnectionType | null;
  onSelectType?: (type: EmailConnectionType) => void;
  onDismiss?: () => void;
}

export function ConnectionTypeGuide({
  selectedType,
  onSelectType,
  onDismiss,
}: ConnectionTypeGuideProps) {
  const [expandedType, setExpandedType] = useState<EmailConnectionType | null>(
    selectedType ?? null
  );

  const handleSelect = (type: EmailConnectionType): void => {
    setExpandedType(type);
    onSelectType?.(type);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Which connection type should I choose?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Compare connection types to find the best fit for your needs
          </p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss guide"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        {CONNECTION_TYPES.map((info) => {
          const isExpanded = expandedType === info.type;
          const isSelected = selectedType === info.type;

          return (
            <Card
              key={info.type}
              className={`cursor-pointer transition-all ${
                isSelected ? 'border-primary border-2' : ''
              }`}
              onClick={() => {
                handleSelect(info.type);
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{info.title}</CardTitle>
                    {isSelected && (
                      <CheckCircleIcon className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      setExpandedType(isExpanded ? null : info.type);
                    }}
                  >
                    <InformationCircleIcon
                      className={`w-5 h-5 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </Button>
                </div>
                <CardDescription className="text-xs">
                  Setup: {info.setupTime} • Security: {info.security}
                </CardDescription>
              </CardHeader>

              {isExpanded && (
                <CardContent className="pt-0 space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Best for:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {info.bestFor.map((item, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2 text-green-600">
                        Advantages
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {info.pros.map((pro, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2 text-amber-600">
                        Considerations
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {info.cons.map((con, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="mt-1">•</span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {selectedType && (
        <div className="p-4 bg-primary/10 border border-primary rounded-lg">
          <p className="text-sm font-medium text-primary">
            Selected: {CONNECTION_TYPES.find((t) => t.type === selectedType)?.title}
          </p>
        </div>
      )}
    </div>
  );
}

