import type { ActivityEventType, NotificationType } from '@repo/contracts';
import { prisma } from '@repo/db';

export interface ActivityInput {
  userId: string;
  type: ActivityEventType;
  message: string;
  company?: string;
  campaignName?: string | null;
}

export async function recordActivity(input: ActivityInput): Promise<void> {
  await prisma.activityEvent.create({
    data: {
      userId: input.userId,
      type: input.type,
      message: input.message,
      company: input.company ?? '',
      campaignName: input.campaignName ?? null,
    },
  });
}

export interface NotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message?: string | null;
  priority?: 'high' | 'normal' | 'low';
}

export async function createNotification(input: NotificationInput): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message ?? null,
      priority: input.priority ?? 'normal',
    },
  });
}

export async function notifyEmailFailure(userId: string, company: string, error: string): Promise<void> {
  await createNotification({
    userId,
    type: 'queue_failed',
    priority: 'high',
    title: `Email failed for ${company}`,
    message: error,
  });
}

export async function notifyCampaignCompleted(userId: string, campaignName: string): Promise<void> {
  await createNotification({
    userId,
    type: 'campaign_completed',
    priority: 'normal',
    title: `Campaign "${campaignName}" completed`,
  });
}

export async function notifyEmailReplied(userId: string, company: string, campaignName: string | null): Promise<void> {
  await createNotification({
    userId,
    type: 'email_reply',
    priority: 'normal',
    title: `Reply received from ${company}`,
    message: campaignName ? `Campaign: ${campaignName}` : null,
  });
}

export async function markEmailOpened(emailId: string): Promise<void> {
  const email = await prisma.generatedEmail.findUnique({ where: { id: emailId } });
  if (!email || email.openedAt) return;
  await prisma.generatedEmail.update({
    where: { id: emailId },
    data: {
      openedAt: new Date(),
      timeline: { create: [{ event: 'email_opened', detail: 'Recipient opened the email (tracking pixel)' }] },
    },
  });
}

export async function recordReplyOnEmail(emailId: string): Promise<void> {
  const email = await prisma.generatedEmail.findUnique({ where: { id: emailId } });
  if (!email || email.repliedAt) return;

  await prisma.generatedEmail.update({
    where: { id: emailId },
    data: {
      status: 'replied',
      repliedAt: new Date(),
      timeline: { create: [{ event: 'email_replied', detail: 'Reply received' }] },
    },
  });

  await prisma.campaign.update({
    where: { id: email.campaignId },
    data: { replies: { increment: 1 } },
  });

  const campaign = await prisma.campaign.findUnique({ where: { id: email.campaignId } });
  await recordActivity({
    userId: email.userId,
    type: 'email_replied',
    message: `Reply received from ${email.companyName}`,
    company: email.companyName,
    campaignName: campaign?.name ?? null,
  });
  await notifyEmailReplied(email.userId, email.companyName, campaign?.name ?? null);
}

export async function markEmailBounced(emailId: string, detail: string | null): Promise<void> {
  const email = await prisma.generatedEmail.findUnique({ where: { id: emailId } });
  if (!email || email.bouncedAt) return;
  await prisma.generatedEmail.update({
    where: { id: emailId },
    data: {
      status: 'bounced',
      bouncedAt: new Date(),
      timeline: { create: [{ event: 'email_bounced', detail: detail ?? 'Bounce reported by provider' }] },
    },
  });
}