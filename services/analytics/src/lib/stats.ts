import { prisma } from '@repo/db';

export interface StatsSnapshot {
  emailsSent: number;
  sentCount: number;
  repliedCount: number;
  openedCount: number;
  bouncedCount: number;
  failedCount: number;
  openRate: number;
  bounceRate: number;
  replyRate: number;
  cost: number;
  campaigns: number;
  companies: number;
  pendingJobs: number;
}

export async function collectStats(userId: string): Promise<StatsSnapshot> {
  const [sentCount, repliedCount, openedCount, bouncedCount, failedCount, campaigns, companies, pendingJobs, usageCost] =
    await Promise.all([
      prisma.generatedEmail.count({ where: { userId, status: { in: ['sent', 'replied', 'opened'] } } }),
      prisma.generatedEmail.count({ where: { userId, status: 'replied' } }),
      prisma.generatedEmail.count({ where: { userId, openedAt: { not: null } } }),
      prisma.generatedEmail.count({ where: { userId, status: 'bounced' } }),
      prisma.generatedEmail.count({ where: { userId, status: 'failed' } }),
      prisma.campaign.count({ where: { userId } }),
      prisma.company.count({ where: { campaign: { userId } } }),
      prisma.queueJob.count({ where: { userId, status: { in: ['queued', 'researching', 'generating', 'sending', 'waiting'] } } }),
      prisma.aIUsageRecord.aggregate({ where: { userId }, _sum: { estimatedCost: true } }),
    ]);

  const emailsSent = sentCount;
  const openRate = emailsSent > 0 ? Math.round((openedCount / emailsSent) * 1000) / 10 : 0;
  const bounceRate = emailsSent > 0 ? Math.round((bouncedCount / emailsSent) * 1000) / 10 : 0;
  const replyRate = emailsSent > 0 ? Math.round((repliedCount / emailsSent) * 1000) / 10 : 0;
  const cost = usageCost._sum.estimatedCost ?? 0;

  return { emailsSent, sentCount, repliedCount, openedCount, bouncedCount, failedCount, openRate, bounceRate, replyRate, cost, campaigns, companies, pendingJobs };
}

export function lastDays(days: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}