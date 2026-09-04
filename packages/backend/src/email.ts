import nodemailer from 'nodemailer';
import type { EmailAccount } from '@prisma/client';
import { logger } from './logger.js';
import { decryptSecret } from './security.js';

export type StoredEmailAccount = EmailAccount;

export interface SendResult {
  sent: boolean;
  dryRun: boolean;
  messageId: string | null;
  error: string | null;
}

function transportFor(account: StoredEmailAccount): nodemailer.Transporter {
  const refreshToken = account.refreshTokenEncrypted ? decryptSecret(account.refreshTokenEncrypted) : undefined;
  const accessToken = account.accessTokenEncrypted ? decryptSecret(account.accessTokenEncrypted) : undefined;

  if (account.type === 'gmail') {
    return nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        type: 'OAuth2',
        user: account.email,
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
        refreshToken,
        accessToken,
      },
    });
  }

  return nodemailer.createTransport({
    host: 'smtp.office365.com',
    port: 587,
    secure: false,
    auth: {
      type: 'OAuth2',
      user: account.email,
      clientId: process.env.OUTLOOK_CLIENT_ID,
      clientSecret: process.env.OUTLOOK_CLIENT_SECRET,
      refreshToken,
      accessToken,
    },
  });
}

export async function sendEmail(
  account: StoredEmailAccount,
  input: { to: string; subject: string; text: string },
): Promise<SendResult> {
  const hasClientId =
    account.type === 'gmail' ? Boolean(process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET) : Boolean(process.env.OUTLOOK_CLIENT_ID && process.env.OUTLOOK_CLIENT_SECRET);
  const hasTokens = Boolean(account.accessTokenEncrypted || account.refreshTokenEncrypted);

  if (!hasClientId || !hasTokens) {
    logger.info({ email: account.email, subject: input.subject }, 'email send in dry-run mode (no OAuth credentials configured)');
    return { sent: true, dryRun: true, messageId: `dry-run-${Date.now()}`, error: null };
  }

  try {
    const transporter = transportFor(account);
    const info = await transporter.sendMail({ from: account.email, to: input.to, subject: input.subject, text: input.text });
    return { sent: true, dryRun: false, messageId: info.messageId ?? null, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error({ email: account.email, error: message }, 'email send failed');
    return { sent: false, dryRun: false, messageId: null, error: message };
  }
}