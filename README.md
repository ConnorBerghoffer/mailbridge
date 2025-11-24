# @connorberghoffer/mailbridge

Email connection management package with OAuth, IMAP, forwarding, and webhook support. Includes React UI components built with shadcn/ui and Tailwind CSS.

## Installation

```bash
pnpm add @connorberghoffer/mailbridge
```

**Note:** Published to GitHub Packages. Configure `.npmrc`:

```
@connorberghoffer:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

## Requirements

- `react` ^19.0.0
- `react-dom` ^19.0.0
- Tailwind CSS
- shadcn/ui components: `button`, `card`, `input`, `label`, `checkbox`

**Note:** UI components require shadcn/ui to be installed in your project. The components use the `@/components/ui/*` import path convention. If you see TypeScript errors about missing UI components during development, ensure shadcn/ui is properly installed and configured in your project.

## Core Usage

### Service

```typescript
import { EmailConnectionService } from '@connorberghoffer/mailbridge';

const service = new EmailConnectionService('https://api.example.com');

// Create connection
const connection = await service.createConnection(organizationId, {
  type: EmailConnectionType.IMAP,
  imapHost: 'imap.gmail.com',
  imapPort: 993,
  imapUsername: 'user@example.com',
  imapPassword: 'password',
  imapFolder: 'INBOX',
});

// Get connection
const existing = await service.getConnection(organizationId);

// Update connection
await service.updateConnection(organizationId, connectionId, {
  status: ConnectionStatus.PAUSED,
});

// Test connection
const testResult = await service.testConnection(organizationId, connectionId);

// OAuth flow
const { authUrl, state } = await service.initiateOAuth(organizationId, 'gmail');
```

### Hooks

```typescript
import { useEmailConnection, useEmailConnections } from '@connorberghoffer/mailbridge';

// Single connection hook
function MyComponent() {
  const { connection, isConnected, stats, isLoading, error, refetch } = useEmailConnection({
    organizationId: 'org-123',
    pollInterval: 30000, // optional, defaults to 30s
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>Status: {connection?.status}</div>;
}

// Multiple connections hook
function ConnectionsList() {
  const { connections, isLoading, error, refetch } = useEmailConnections({
    organizationId: 'org-123',
  });

  return (
    <div>
      {connections.map(conn => (
        <div key={conn.id}>{conn.type}</div>
      ))}
    </div>
  );
}
```

### Components

```tsx
import {
  ConnectionWizard,
  ConnectionStatus,
  OAuthConnector,
  IMAPConnector,
} from '@connorberghoffer/mailbridge';

function EmailSettings() {
  const [connection, setConnection] = useState(null);

  return (
    <ConnectionWizard
      organizationId="org-123"
      connection={connection}
      onSelectMethod={(type) => {
        // Handle method selection
      }}
      onOAuthConnect={async (type) => {
        const service = new EmailConnectionService();
        const { authUrl } = await service.initiateOAuth('org-123', type);
        window.location.href = authUrl;
      }}
      onUpdateIMAP={async (config) => {
        // Update IMAP settings
      }}
      onUpdateFilters={async (filters) => {
        // Update filters
      }}
      onTestConnection={async () => {
        // Test connection
      }}
    />
  );
}
```

## Connection Types

- **OAuth Gmail** - OAuth 2.0 authentication for Gmail
- **OAuth Outlook** - OAuth 2.0 authentication for Microsoft Outlook
- **IMAP** - Direct IMAP connection with credentials
- **Forwarding** - Email forwarding setup
- **Dedicated** - Dedicated inbox address
- **Webhook** - Webhook-based email reception

## Types

```typescript
import type {
  EmailConnection,
  EmailConnectionType,
  ConnectionStatus,
  EmailFilters,
  CreateEmailConnectionInput,
  UpdateEmailConnectionInput,
  ConnectionStats,
} from '@connorberghoffer/mailbridge/types';
```

## API Endpoints

This package expects your backend to provide the following endpoints:

- `POST /api/organizations/:organizationId/email-connections` - Create connection
- `GET /api/organizations/:organizationId/email-connections` - Get connection(s)
- `PATCH /api/organizations/:organizationId/email-connections/:connectionId` - Update connection
- `DELETE /api/organizations/:organizationId/email-connections/:connectionId` - Delete connection
- `POST /api/organizations/:organizationId/email-connections/:connectionId/test` - Test connection
- `POST /api/organizations/:organizationId/email-connections/oauth/initiate` - Initiate OAuth

## License

MIT

