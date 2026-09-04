import { Router } from 'express';
import { prisma } from '@repo/db';
import {
  asyncHandler, ok, requireAuth, serializeCampaign, serializeEmail,
  serializeQueueJob, queueStatus, queues, type AuthRequest,
} from '@repo/backend';
import { collectStats, lastDays } from '../lib/stats.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/stats', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const stats = await collectStats(req.user!.id);
  ok(res, {
    campaigns: stats.campaigns,
    companies: stats.companies,
    emailsSent: stats.emailsSent,
    pendingJobs: stats.pendingJobs,
    replies: stats.repliedCount,
    openRate: stats.openRate,
    bounceRate: stats.bounceRate,
    cost: stats.cost,
  });
}));

dashboardRoutes.get('/charts', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [emails, usage, campaigns] = await Promise.all([
    prisma.generatedEmail.findMany({
      where: { userId, createdAt: { gte: since } },
      select: { createdAt: true, status: true, repliedAt: true },
    }),
    prisma.aIUsageRecord.findMany({ where: { userId, createdAt: { gte: since } }, select: { createdAt: true, estimatedCost: true, campaignId: true } }),
    prisma.campaign.findMany({ where: { userId }, select: { id: true, name: true, cost: true } }),
  ]);

  const days = lastDays(30);
  const byDay = new Map(days.map((d) => [d, { date: d, sent: 0, replied: 0 }]));
  for (const e of emails) {
    const d = e.createdAt.toISOString().slice(0, 10);
    const row = byDay.get(d);
    if (!row) continue;
    if (e.status === 'sent' || e.status === 'replied') row.sent += 1;
    if (e.repliedAt) row.replied += 1;
  }
  const emailsOverTime = [...byDay.values()];

  const costByCampaign = new Map(campaigns.map((c) => [c.id, { campaignId: c.id, name: c.name, cost: 0 }]));
  for (const u of usage) {
    const key = u.campaignId ?? 'none';
    const row = costByCampaign.get(key) ?? { campaignId: key, name: 'No campaign', cost: 0 };
    row.cost += u.estimatedCost;
    costByCampaign.set(key, row);
  }
  for (const c of campaigns) {
    costByCampaign.get(c.id)!.cost += c.cost;
  }

  ok(res, {
    emailsOverTime,
    aiCost: [...costByCampaign.values()].sort((a, b) => b.cost - a.cost).slice(0, 8),
  });
}));

dashboardRoutes.get('/recent-campaigns', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaigns = await prisma.campaign.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 6,
    include: { emails: true, companies: true },
  });
  ok(res, campaigns.map(serializeCampaign));
}));

dashboardRoutes.get('/recent-emails', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const emails = await prisma.generatedEmail.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 8,
    include: { campaign: { select: { name: true } } },
  });
  ok(res, emails.map((e) => serializeEmail(e, e.campaign.name)));
}));

dashboardRoutes.get('/queue', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const [queued, running, completedToday, failedToday, activeJobs] = await Promise.all([
    prisma.queueJob.count({ where: { userId, status: 'queued' } }),
    prisma.queueJob.count({ where: { userId, status: { in: ['researching', 'generating', 'sending', 'waiting'] } } }),
    prisma.queueJob.count({ where: { userId, status: 'completed', updatedAt: { gte: startOfDay } } }),
    prisma.queueJob.count({ where: { userId, status: 'failed' } }),
    prisma.queueJob.findMany({ where: { userId, status: { not: 'completed' } }, orderBy: { createdAt: 'asc' }, take: 12 }),
  ]);

  const workers = await Promise.all(
    Object.entries(queues).map(async ([name, q]) => {
      const status = await queueStatus(q);
      return { name, id: `worker-${name}`, status: status === 'running' ? 'healthy' : 'paused', jobCount: 0 };
    }),
  );

  const allRunning = workers.every((w) => w.status === 'healthy');

  ok(res, {
    paused: !allRunning,
    counts: { queued, running, completed: completedToday, failed: failedToday },
    jobs: activeJobs.map((j) => serializeQueueJob(j, '')),
    workers,
  });
}));

dashboardRoutes.get('/ai-activity', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const activities = await prisma.activityEvent.findMany({
    where: { userId: req.user!.id },
    orderBy: { timestamp: 'desc' },
    take: 15,
  });
  ok(res, activities.map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    company: a.company,
    campaignName: a.campaignName,
    timestamp: a.timestamp.toISOString(),
  })));
}));