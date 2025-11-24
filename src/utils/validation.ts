import { z } from 'zod';
import type {
  CreateEmailConnectionInput,
  UpdateEmailConnectionInput,
  EmailFilters,
} from '../types/index.js';
import { ValidationError } from '../errors.js';

export const CreateEmailConnectionInputSchema = z.object({
  organizationId: z.string().min(1),
  type: z.enum([
    'OAUTH_GMAIL',
    'OAUTH_OUTLOOK',
    'FORWARDING',
    'DEDICATED',
    'IMAP',
    'WEBHOOK',
  ]),
  provider: z.string().optional(),
  filters: z
    .object({
      subjects: z.array(z.string()).optional(),
      senders: z.array(z.string()).optional(),
      keywords: z.array(z.string()).optional(),
      requirePdf: z.boolean().optional(),
      requireExcel: z.boolean().optional(),
      requireCsv: z.boolean().optional(),
      allowNoAttachments: z.boolean().optional(),
      processUnreadOnly: z.boolean().optional(),
      markAsRead: z.boolean().optional(),
      moveToFolder: z.string().optional(),
      applyLabel: z.string().optional(),
    })
    .optional(),
  imapHost: z.string().optional(),
  imapPort: z.number().int().positive().optional(),
  imapUsername: z.string().email().optional(),
  imapPassword: z.string().optional(),
  imapFolder: z.string().optional(),
});

export const UpdateEmailConnectionInputSchema = z.object({
  filters: z
    .object({
      subjects: z.array(z.string()).optional(),
      senders: z.array(z.string()).optional(),
      keywords: z.array(z.string()).optional(),
      requirePdf: z.boolean().optional(),
      requireExcel: z.boolean().optional(),
      requireCsv: z.boolean().optional(),
      allowNoAttachments: z.boolean().optional(),
      processUnreadOnly: z.boolean().optional(),
      markAsRead: z.boolean().optional(),
      moveToFolder: z.string().optional(),
      applyLabel: z.string().optional(),
    })
    .optional(),
  status: z.enum(['ACTIVE', 'PAUSED', 'ERROR']).optional(),
  imapHost: z.string().optional(),
  imapPort: z.number().int().positive().optional(),
  imapUsername: z.string().email().optional(),
  imapPassword: z.string().optional(),
  imapFolder: z.string().optional(),
  gmailLabelIds: z.array(z.string()).optional(),
  syncIntervalMinutes: z.number().int().positive().optional(),
});

export function validateCreateInput(
  input: CreateEmailConnectionInput
): CreateEmailConnectionInput {
  try {
    return CreateEmailConnectionInputSchema.parse(input) as CreateEmailConnectionInput;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
      }));
      throw new ValidationError('Invalid create email connection input', undefined, errors);
    }
    throw error;
  }
}

export function validateUpdateInput(
  input: UpdateEmailConnectionInput
): UpdateEmailConnectionInput {
  try {
    return UpdateEmailConnectionInputSchema.parse(input) as UpdateEmailConnectionInput;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
      }));
      throw new ValidationError('Invalid update email connection input', undefined, errors);
    }
    throw error;
  }
}

export function validateEmailFilters(filters: Partial<EmailFilters>): EmailFilters {
  const schema = z.object({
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

  try {
    return schema.parse(filters) as EmailFilters;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
      }));
      throw new ValidationError('Invalid email filters', undefined, errors);
    }
    throw error;
  }
}

