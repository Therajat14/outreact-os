import { Router } from 'express';
import { prisma } from '@repo/db';
import {
  ApiError, asyncHandler, ok, paginated, paramId, toPagination, requireAuth,
  serializeQueueJob, queueStatus, queues, type AuthRequest,
} from '@repo/backend';

export const queueRoutes = Router();

queueRoutes.get('/jobs', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const where = { userId: req.user!.id };
  const [jobs, total] = await Promise.all([
    prisma.queueJob.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.queueJob.count({ where }),
  ]);
  paginated(res, { data: jobs.map((j) => serializeQueueJob(j, '')), total, page, pageSize });
}));

queueRoutes.get('/summary', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const where = { userId };
  const stats = await prisma.queueJob.groupBy({ by: ['status'], where, _count: { _all: true } });
  const byStatus = new Map(stats.map((s) => [s.status, s._count._all]));
  const workers = await Promise.all(
    Object.entries(queues).map(async ([name, q]) => ({
      name,
      id: `worker-${name}`,
      status: (await queueStatus(q)) === 'running' ? 'healthy' : 'paused',
      jobCount: 0,
    })),
  );
  ok(res, {
    counts: {
      queued: byStatus.get('queued') ?? 0,
      running: (byStatus.get('researching') ?? 0) + (byStatus.get('generating') ?? 0) + (byStatus.get('sending') ?? 0) + (byStatus.get('waiting') ?? 0),
      completed: byStatus.get('completed') ?? 0,
      failed: byStatus.get('failed') ?? 0,
    },
    workers,
  });
}));

queueRoutes.get('/activity', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const activities = await prisma.activityEvent.findMany({
    where: { userId: req.user!.id },
    orderBy: { timestamp: 'desc' },
    take: 20,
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

queueRoutes.post('/pause', requireAuth, asyncHandler(async (_req: AuthRequest, res) => {
  for (const q of Object.values(queues)) await q.pause();
  ok(res, { paused: true });
}));

queueRoutes.post('/resume', requireAuth, asyncHandler(async (_req: AuthRequest, res) => {
  for (const q of Object.values(queues)) await q.resume();
  ok(res, { paused: false });
}));

queueRoutes.post('/retry/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const job = await prisma.queueJob.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!job) throw new ApiError(404, 'Queue job not found', 'NOT_FOUND');
  const updated = await prisma.queueJob.update({
    where: { id: job.id },
    data: { status: 'queued', currentStep: 'queued', lastError: null, startedAt: null },
  });
  ok(res, serializeQueueJob(updated, ''));
}));