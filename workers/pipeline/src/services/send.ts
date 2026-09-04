import { prisma } from '@repo/db';
import type { SendJobData } from '@repo/contracts';
import { sendEmail, createNotification, notifyEmailFailure, logger } from '@repo/backend';
import { traceActivity } from './trace.js';
import { sleep } from './util.js';

export async function processSend(data: SendJobData): Promise<void> {
  const { queueJobId, emailId, campaignId, companyId, userId } = data;

  const email = await prisma.generatedEmail.findUnique({ where: { id: emailId } });
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!email || !campaign || !company) throw new Error('Email, campaign or company not found');

  if (email.status === 'sent' || email.status === 'replied') return;

  await prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'sending', currentStep: 'sending', startedAt: new Date(), worker: 'send-worker' } });
  await prisma.campaign.update({ where: { id: campaignId }, data: { status: 'running' } });

  // Respect configured pacing: per-send delay and daily limit.
  if (campaign.emailDelay > 0) await sleep(Math.min(campaign.emailDelay, 3600) * 1000);
  await waitForDailyBudget(campaignId, campaign.dailyLimit);
  await waitForWorkingHours(campaign);

  const account = await prisma.emailAccount.findFirst({ where: { userId, status: 'connected' } });

  let sent = false;
  let dryRun = false;
  let error: string | null = null;
  let messageId: string | null = null;

  if (account) {
    const res = await sendEmail(account, {
      to: email.recipientEmail,
      subject: email.subject,
      text: email.body,
    });
    sent = res.sent;
    dryRun = res.dryRun;
    error = res.error;
    messageId = res.messageId;
  } else {
    // No connected account — keep the pipeline moving in dry-run mode so the
    // full flow (research → generate → approve → send → track) is demonstrable.
    sent = true;
    dryRun = true;
    messageId = `dry-run-${Date.now()}`;
  }

  if (!sent) {
    await prisma.generatedEmail.update({
      where: { id: emailId },
      data: {
        status: 'failed',
        timeline: { create: [{ event: 'email_failed', detail: error ?? 'Send failed' }] },
      },
    });
    await prisma.queueJob.update({
      where: { id: queueJobId },
      data: { status: 'failed', lastError: error ?? 'Send failed' },
    });
    await traceActivity(userId, 'email_failed', `Email failed for ${company.name}`, company.name, campaign.name);
    await notifyEmailFailure(userId, company.name, error ?? 'Send failed');
    throw new Error(error ?? 'Send failed');
  }

  await prisma.generatedEmail.update({
    where: { id: emailId },
    data: {
      status: 'sent',
      sentAt: new Date(),
      timeline: { create: [{ event: 'email_sent', detail: dryRun ? 'Dry-run send (no email account connected)' : `Sent via ${account?.type ?? 'mock'} (${messageId})` }] },
    },
  });

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { emailsSent: { increment: 1 } },
  });

  await prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'completed', currentStep: 'completed' } });

  await traceActivity(
    userId,
    'email_sent',
    `${dryRun ? 'Dry-run emailed' : 'Emailed'} ${company.name} — "${email.subject}"${dryRun ? ' (no email account connected)' : ''}`,
    company.name,
    campaign.name,
  );

  logger.info({ emailId, companyId, dryRun }, 'email sent');

  await maybeCompleteCampaign(campaignId);
}

async function waitForDailyBudget(campaignId: string, dailyLimit: number): Promise<void> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const sentToday = await prisma.generatedEmail.count({
    where: { campaignId, status: 'sent', sentAt: { gte: startOfDay } },
  });
  if (sentToday >= dailyLimit) {
    logger.info({ campaignId, sentToday, dailyLimit }, 'daily limit reached, waiting for reset');
    const nextDay = new Date(startOfDay);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    await sleep(Math.max(0, nextDay.getTime() - Date.now()) + 5000);
  }
}

async function waitForWorkingHours(campaign: { workingHoursStart: string | null; workingHoursEnd: string | null; timezone: string | null }): Promise<void> {
  if (!campaign.workingHoursStart || !campaign.workingHoursEnd) return;

  const tz = campaign.timezone ?? 'UTC';
  const parts = campaign.workingHoursStart.split(':').map(Number);
  const startMin = (parts[0] ?? 9) * 60 + (parts[1] ?? 0);
  const endParts = campaign.workingHoursEnd.split(':').map(Number);
  const endMin = (endParts[0] ?? 18) * 60 + (endParts[1] ?? 0);

  const now = Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
  const nowDate = new Date(now);
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();

  if (nowMin < startMin || nowMin >= endMin) {
    const waitMs = toNextWorkingHour(nowDate, startMin);
    logger.info({ now, waitMs }, 'outside working hours, delaying send');
    await sleep(waitMs + 5000);
  }
}

function toNextWorkingHour(now: Date, startMin: number): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const nowMs = now.getTime();
  const nowDayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWorkingMs = nowDayStart + startMin * 60000;
  if (startOfWorkingMs > nowMs) return startOfWorkingMs - nowMs;
  return nowDayStart + msPerDay + startMin * 60000 - nowMs;
}

async function maybeCompleteCampaign(campaignId: string): Promise<void> {
  const [total, waiting] = await Promise.all([
    prisma.generatedEmail.count({ where: { campaignId } }),
    prisma.generatedEmail.count({ where: { campaignId, status: { in: ['pending_review', 'draft', 'queued'] } } }),
  ]);
  if (total === 0 || waiting > 0) return;

  const campaign = await prisma.campaign.update({ where: { id: campaignId }, data: { status: 'completed' } });
  await createNotification({
    userId: campaign.userId,
    type: 'campaign_completed',
    title: `Campaign "${campaign.name}" completed`,
  });
}