import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { EmailFilters } from '../types/index.js';
import { useState } from 'react';
import { FilterConfig } from './FilterConfig';

interface IMAPConnectorProps {
  organizationId: string;
  imapHost: string | null;
  imapPort: number | null;
  imapUsername: string | null;
  imapPassword: string | null;
  imapFolder: string | null;
  filters: EmailFilters;
  onUpdate: (config: {
    imapHost: string;
    imapPort: number;
    imapUsername: string;
    imapPassword: string;
    imapFolder: string;
  }) => Promise<void>;
  onUpdateFilters: (filters: EmailFilters) => Promise<void>;
  onTest: () => Promise<void>;
  isLoading?: boolean;
}

const providerConfigs: Record<string, { host: string; port: number }> = {
  gmail: { host: 'imap.gmail.com', port: 993 },
  outlook: { host: 'outlook.office365.com', port: 993 },
  yahoo: { host: 'imap.mail.yahoo.com', port: 993 },
  other: { host: '', port: 993 },
};

export function IMAPConnector({
  organizationId: _organizationId,
  imapHost,
  imapPort,
  imapUsername,
  imapPassword,
  imapFolder,
  filters,
  onUpdate,
  onUpdateFilters,
  onTest,
  isLoading = false,
}: IMAPConnectorProps) {
  const [provider, setProvider] = useState<string>(
    imapHost === 'imap.gmail.com'
      ? 'gmail'
      : imapHost === 'outlook.office365.com'
        ? 'outlook'
        : 'other'
  );
  const [host, setHost] = useState(imapHost ?? '');
  const [port, setPort] = useState(imapPort?.toString() ?? '993');
  const [username, setUsername] = useState(imapUsername ?? '');
  const [password, setPassword] = useState('');
  const [folder, setFolder] = useState(imapFolder ?? 'INBOX');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);
    if (newProvider !== 'other') {
      const config = providerConfigs[newProvider];
      if (config) {
        setHost(config.host);
        setPort(config.port.toString());
      }
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!host.trim()) {
      errors.host = 'IMAP server is required';
    } else if (!host.includes('.')) {
      errors.host = 'Invalid IMAP server address';
    }

    const portNum = parseInt(port, 10);
    if (!port || isNaN(portNum) || portNum < 1 || portNum > 65535) {
      errors.port = 'Port must be between 1 and 65535';
    }

    if (!username.trim()) {
      errors.username = 'Email address is required';
    } else if (!username.includes('@')) {
      errors.username = 'Invalid email address';
    }

    if (!password && !imapPassword) {
      errors.password = 'Password is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (): Promise<void> => {
    if (!validate()) {
      return;
    }

    setTestResult(null);
    await onUpdate({
      imapHost: host,
      imapPort: parseInt(port, 10),
      imapUsername: username,
      imapPassword: password || (imapPassword ?? ''),
      imapFolder: folder,
    });
  };

  const handleTest = async (): Promise<void> => {
    if (!validate()) {
      return;
    }

    setTestResult(null);
    try {
      await onTest();
      setTestResult({
        success: true,
        message: 'Connection test successful! Your IMAP settings are correct.',
      });
    } catch (error) {
      setTestResult({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Connection test failed. Please check your settings.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Connect via IMAP</h2>
        <p className="text-muted-foreground">
          Configure IMAP settings to connect your email account
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connection Details</CardTitle>
          <CardDescription>
            Enter your IMAP credentials to connect your email account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email Provider</Label>
            <select
              value={provider}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleProviderChange(e.target.value)}
              className="flex h-10 w-full border-0 border-b bg-transparent py-2 text-sm outline-none ring-0"
            >
              <option value="gmail">Gmail</option>
              <option value="outlook">Outlook / Office 365</option>
              <option value="yahoo">Yahoo Mail</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imap-host">IMAP Server</Label>
            <Input
              id="imap-host"
              value={host}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setHost(e.target.value);
                if (validationErrors.host) {
                  setValidationErrors({ ...validationErrors, host: '' });
                }
              }}
              placeholder="imap.example.com"
              required
              className={validationErrors.host ? 'border-red-500' : ''}
            />
            {validationErrors.host && (
              <p className="text-xs text-red-500">{validationErrors.host}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="imap-port">Port</Label>
            <Input
              id="imap-port"
              type="number"
              value={port}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setPort(e.target.value);
                if (validationErrors.port) {
                  setValidationErrors({ ...validationErrors, port: '' });
                }
              }}
              placeholder="993"
              required
              className={validationErrors.port ? 'border-red-500' : ''}
            />
            {validationErrors.port && (
              <p className="text-xs text-red-500">{validationErrors.port}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Common ports: 993 (SSL), 143 (TLS), 995 (POP3 SSL)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imap-username">Email Address</Label>
            <Input
              id="imap-username"
              type="email"
              value={username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setUsername(e.target.value);
                if (validationErrors.username) {
                  setValidationErrors({ ...validationErrors, username: '' });
                }
              }}
              placeholder="your@email.com"
              required
              className={validationErrors.username ? 'border-red-500' : ''}
            />
            {validationErrors.username && (
              <p className="text-xs text-red-500">{validationErrors.username}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="imap-password">Password / App Password</Label>
            <Input
              id="imap-password"
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setPassword(e.target.value);
                if (validationErrors.password) {
                  setValidationErrors({ ...validationErrors, password: '' });
                }
              }}
              placeholder={imapPassword ? 'Enter new password or leave blank' : 'Enter password'}
              className={validationErrors.password ? 'border-red-500' : ''}
            />
            {validationErrors.password && (
              <p className="text-xs text-red-500">{validationErrors.password}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Use an app-specific password if you have 2FA enabled. For Gmail, create an app
              password in your Google Account settings.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imap-folder">Folder to Monitor</Label>
            <Input
              id="imap-folder"
              value={folder}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFolder(e.target.value)}
              placeholder="INBOX"
            />
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-lg ${
                testResult.success
                  ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800'
                  : 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800'
              }`}
            >
              <p
                className={`text-sm ${
                  testResult.success
                    ? 'text-green-800 dark:text-green-200'
                    : 'text-red-800 dark:text-red-200'
                }`}
              >
                {testResult.message}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => {
                void handleSave();
              }}
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save & Connect'}
            </Button>
            <Button
              onClick={() => {
                void handleTest();
              }}
              variant="outline"
              disabled={isLoading}
            >
              Test Connection
            </Button>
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
    </div>
  );
}

