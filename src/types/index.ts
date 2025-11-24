import { z } from 'zod';

export enum EmailConnectionType {
  OAUTH_GMAIL = 'OAUTH_GMAIL',
  OAUTH_OUTLOOK = 'OAUTH_OUTLOOK',
  FORWARDING = 'FORWARDING',
  DEDICATED = 'DEDICATED',
  IMAP = 'IMAP',
  WEBHOOK = 'WEBHOOK',
}

export enum ConnectionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ERROR = 'ERROR',
}

export enum EmailStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
}

export const EmailFiltersSchema = z.object({
  subjects: z.array(z.string()).default([]),
  senders: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  requirePdf: z.boolean().default(true),
  requireExcel: z.boolean().default(false),
  requireCsv: z.boolean().default(false),
  allowNoAttachments: z.boolean().default(false),
  processUnreadOnly: z.boolean().default(false),
  markAsRead: z.boolean().default(false),
  moveToFolder: z.string().optional(),
  applyLabel: z.string().optional(),
});

export type EmailFilters = z.infer<typeof EmailFiltersSchema>;

export interface EmailConnection {
  id: string;
  organizationId: string;
  type: EmailConnectionType;
  provider: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: Date | null;
  imapHost: string | null;
  imapPort: number | null;
  imapUsername: string | null;
  imapPassword: string | null;
  imapFolder: string | null;
  inboundAddress: string | null;
  webhookUrl: string | null;
  webhookSecret: string | null;
  filters: EmailFilters;
  status: ConnectionStatus;
  lastSyncAt: Date | null;
  gmailHistoryId: string | null;
  gmailLabelIds: string[];
  syncIntervalMinutes: number | null;
  lastError: string | null;
  emailsReceived: number;
  emailsProcessed: number;
  emailsFailed: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReceivedEmail {
  id: string;
  emailConnectionId: string;
  from: string;
  subject: string;
  body: string | null;
  html: string | null;
  receivedAt: Date;
  status: EmailStatus;
  processedAt: Date | null;
  failureReason: string | null;
  attachmentCount: number;
  createdAt: Date;
}

export interface EmailAttachment {
  id: string;
  receivedEmailId: string;
  filename: string;
  contentType: string;
  size: number;
  storageUrl: string;
  createdAt: Date;
}

export interface CreateEmailConnectionInput {
  organizationId: string;
  type: EmailConnectionType;
  provider?: string;
  filters?: Partial<EmailFilters>;
  imapHost?: string;
  imapPort?: number;
  imapUsername?: string;
  imapPassword?: string;
  imapFolder?: string;
}

export interface UpdateEmailConnectionInput {
  filters?: Partial<EmailFilters>;
  status?: ConnectionStatus;
  imapHost?: string;
  imapPort?: number;
  imapUsername?: string;
  imapPassword?: string;
  imapFolder?: string;
  gmailLabelIds?: string[];
  syncIntervalMinutes?: number;
}

export interface OAuthCallbackData {
  code: string;
  state: string;
  provider: 'gmail' | 'microsoft';
}

export interface ConnectionStats {
  emailsReceived: number;
  emailsProcessed: number;
  emailsFailed: number;
  emailsSkipped: number;
  lastSyncAt: Date | null;
  status: ConnectionStatus;
}
