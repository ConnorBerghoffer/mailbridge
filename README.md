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
import { EmailConnectionService, setDebugMode } from '@connorberghoffer/mailbridge';

// Enable debug mode for verbose logging
setDebugMode(true);

// Create service with configuration options
const service = new EmailConnectionService({
  baseUrl: 'https://api.example.com',
  timeout: 30000, // 30 seconds
  retries: 3, // Retry failed requests 3 times
  retryDelay: 1000, // Initial delay between retries
  headers: {
    'X-Custom-Header': 'value',
  },
  onRequest: (url, options) => {
    console.log('Request:', url, options);
  },
  onResponse: (url, response) => {
    console.log('Response:', url, response.status);
  },
  onError: (url, error) => {
    console.error('Error:', url, error);
  },
});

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

### Error Handling

```typescript
import {
  EmailConnectionError,
  OAuthError,
  NetworkError,
  TimeoutError,
  ValidationError,
} from '@connorberghoffer/mailbridge';

try {
  await service.createConnection(organizationId, input);
} catch (error) {
  if (error instanceof EmailConnectionError) {
    console.error('Connection error:', error.message, error.statusCode);
  } else if (error instanceof OAuthError) {
    console.error('OAuth error:', error.provider, error.step);
  } else if (error instanceof ValidationError) {
    console.error('Validation errors:', error.errors);
  } else if (error instanceof NetworkError) {
    console.error('Network error:', error.url, error.statusCode);
  } else if (error instanceof TimeoutError) {
    console.error('Request timed out after:', error.timeout);
  }
}
```

### Validation

```typescript
import { validateCreateInput, validateUpdateInput, validateEmailFilters } from '@connorberghoffer/mailbridge';

// Validate inputs before sending to API
const validatedInput = validateCreateInput({
  organizationId: 'org-123',
  type: EmailConnectionType.IMAP,
  // ... other fields
});

const validatedFilters = validateEmailFilters({
  requirePdf: true,
  senders: ['noreply@example.com'],
});
```

### Hooks

```typescript
import { useEmailConnection, useEmailConnections } from '@connorberghoffer/mailbridge';

// Single connection hook with enhanced options
function MyComponent() {
  const { connection, isConnected, stats, isLoading, error, refetch } = useEmailConnection({
    organizationId: 'org-123',
    pollInterval: 30000, // optional, defaults to 30s
    enabled: true, // optional, disable polling
    serviceOptions: {
      baseUrl: 'https://api.example.com',
      timeout: 30000,
      retries: 3,
    },
    onError: (error) => {
      console.error('Connection error:', error);
    },
    onSuccess: (connection) => {
      console.log('Connection loaded:', connection.id);
    },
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

## Advanced Features

### Debug Mode

```typescript
import { setDebugMode, setCustomLogger } from '@connorberghoffer/mailbridge';

// Enable debug logging
setDebugMode(true);

// Or use a custom logger
setCustomLogger({
  debug: (...args) => console.debug('[Custom]', ...args),
  info: (...args) => console.info('[Custom]', ...args),
  warn: (...args) => console.warn('[Custom]', ...args),
  error: (...args) => console.error('[Custom]', ...args),
});
```

### Retry Logic

The service automatically retries failed requests with exponential backoff. Configure retries:

```typescript
const service = new EmailConnectionService({
  retries: 3, // Number of retry attempts
  retryDelay: 1000, // Initial delay in ms
  // Exponential backoff: 1s, 2s, 4s, max 10s
});
```

### Request Timeout

Set a custom timeout for API requests:

```typescript
const service = new EmailConnectionService({
  timeout: 60000, // 60 seconds
});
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

