import { Router } from 'express';
import { prisma } from '@repo/db';
import { asyncHandler, ok, requireAuth, type AuthRequest } from '@repo/backend';
import { collectStats, lastDays } from '../lib/stats.js';

export const analyticsRoutes = Router();

analyticsRoutes.get('/summary', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const stats = await collectStats(userId);
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [emails, usage, campaigns] = await Promise.all([
    prisma.generatedEmail.findMany({
      where: { userId, createdAt: { gte: since } },
      select: { createdAt: true, status: true, repliedAt: true },
    }),
    prisma.aIUsageRecord.findMany({ where: { userId, createdAt: { gte: since } }, select: { createdAt: true, providerType: true, model: true, totalTokens: true, estimatedCost: true, requestCount: true } }),
    prisma.campaign.findMany({
      where: { userId },
      include: { emails: true },
      orderBy: { createdAt: 'desc' },
    }),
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

  const providerUsage = new Map<string, { name: string; tokens: number; cost: number; requests: number }>();
  for (const u of usage) {
    const key = `${u.providerType}:${u.model}`;
    const cur = providerUsage.get(key) ?? { name: `${u.providerType} · ${u.model}`, tokens: 0, cost: 0, requests: 0 };
    cur.tokens += u.totalTokens;
    cur.cost += u.estimatedCost;
    cur.requests += u.requestCount;
    providerUsage.set(key, cur);
  }

  const costByDay = new Map(days.map((d) => [d, { date: d, cost: 0 }]));
  for (const u of usage) {
    const d = u.createdAt.toISOString().slice(0, 10);
    const row = costByDay.get(d);
    if (!row) continue;
    row.cost += u.estimatedCost;
  }

  ok(res, {
    emailsSent: stats.emailsSent,
    replies: stats.repliedCount,
    replyRate: stats.replyRate,
    bounceRate: stats.bounceRate,
    openRate: stats.openRate,
    aiRequests: usage.reduce((s, u) => s + u.requestCount, 0),
    aiTokens: usage.reduce((s, u) => s + u.totalTokens, 0),
    estimatedAiCost: stats.cost,
    emailsOverTime,
    costOverTime: [...costByDay.values()],
    providerUsage: [...providerUsage.values()],
    campaignComparison: campaigns.map((c) => {
      const emailsSent = c.emails.filter((e) => e.status === 'sent' || e.status === 'replied').length;
      const replies = c.emails.filter((e) => e.status === 'replied').length;
      const opens = c.emails.filter((e) => e.openedAt).length;
      const bounces = c.emails.filter((e) => e.status === 'bounced').length;
      return {
        campaignId: c.id,
        name: c.name,
        sent: emailsSent,
        replies,
        openRate: emailsSent > 0 ? Math.round((opens / emailsSent) * 1000) / 10 : 0,
        bounceRate: emailsSent > 0 ? Math.round((bounces / emailsSent) * 1000) / 10 : 0,
        status: c.status,
        cost: c.cost,
      };
    }),
  });
}));