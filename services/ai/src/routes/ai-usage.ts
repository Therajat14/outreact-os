import { Router } from 'express';
import { prisma } from '@repo/db';
import { asyncHandler, ok, paginated, toPagination, requireAuth, type AuthRequest } from '@repo/backend';

export const aiUsageRoutes = Router();

aiUsageRoutes.get('/records', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const where = { userId: req.user!.id };
  const [records, total] = await Promise.all([
    prisma.aIUsageRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: { campaign: { select: { name: true } } },
    }),
    prisma.aIUsageRecord.count({ where }),
  ]);

  paginated(res, {
    data: records.map((r) => ({
      id: r.id,
      providerType: r.providerType,
      model: r.model,
      campaignId: r.campaignId ?? undefined,
      campaignName: r.campaign?.name,
      requestCount: r.requestCount,
      inputTokens: r.inputTokens,
      outputTokens: r.outputTokens,
      totalTokens: r.totalTokens,
      estimatedCost: r.estimatedCost,
      createdAt: r.createdAt.toISOString(),
    })),
    total,
    page,
    pageSize,
  });
}));

aiUsageRoutes.get('/summary', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const [records, totalRequests, totalTokens, costAgg] = await Promise.all([
    prisma.aIUsageRecord.findMany({ where: { userId }, orderBy: { createdAt: 'asc' }, include: { campaign: { select: { name: true } } } }),
    prisma.aIUsageRecord.aggregate({ where: { userId }, _sum: { requestCount: true } }),
    prisma.aIUsageRecord.aggregate({ where: { userId }, _sum: { totalTokens: true } }),
    prisma.aIUsageRecord.aggregate({ where: { userId }, _sum: { estimatedCost: true } }),
  ]);

  const requests = totalRequests._sum.requestCount ?? records.reduce((s, r) => s + r.requestCount, 0);
  const tokens = totalTokens._sum.totalTokens ?? 0;
  const cost = costAgg._sum.estimatedCost ?? 0;

  const byModel = new Map<string, { model: string; providerType: string; tokens: number; cost: number; requests: number }>();
  const byCampaign = new Map<string, { campaignId: string; campaignName: string; tokens: number; cost: number; requests: number }>();
  const byDay = new Map<string, { date: string; tokens: number; cost: number; requests: number }>();

  for (const r of records) {
    const key = `${r.providerType}:${r.model}`;
    const cur = byModel.get(key) ?? { model: r.model, providerType: r.providerType, tokens: 0, cost: 0, requests: 0 };
    cur.tokens += r.totalTokens;
    cur.cost += r.estimatedCost;
    cur.requests += r.requestCount;
    byModel.set(key, cur);

    const cId = r.campaignId ?? 'none';
    const row = byCampaign.get(cId) ?? { campaignId: r.campaignId ?? 'none', campaignName: r.campaign?.name ?? 'No campaign', tokens: 0, cost: 0, requests: 0 };
    row.tokens += r.totalTokens;
    row.cost += r.estimatedCost;
    row.requests += r.requestCount;
    byCampaign.set(cId, row);

    const day = r.createdAt.toISOString().slice(0, 10);
    const d = byDay.get(day) ?? { date: day, tokens: 0, cost: 0, requests: 0 };
    d.tokens += r.totalTokens;
    d.cost += r.estimatedCost;
    d.requests += r.requestCount;
    byDay.set(day, d);
  }

  ok(res, {
    totalRequests: requests,
    totalTokens: tokens,
    estimatedCost: cost,
    avgTokensPerRequest: requests > 0 ? Math.round(tokens / requests) : 0,
    providerUsage: [...byModel.values()].map((m) => ({ name: `${m.providerType} · ${m.model}`, tokens: m.tokens, cost: m.cost, requests: m.requests })),
    usageByCampaign: [...byCampaign.values()],
    requestsOverTime: [...byDay.values()].map((d) => ({ date: d.date, requests: d.requests, tokens: d.tokens, cost: d.cost })),
  });
}));