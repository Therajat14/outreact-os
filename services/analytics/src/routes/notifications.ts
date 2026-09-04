import { Router } from 'express';
import { prisma } from '@repo/db';
import { ApiError, asyncHandler, ok, paramId, requireAuth, toPagination, type AuthRequest } from '@repo/backend';

export const notificationRoutes = Router();

notificationRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { skip, take } = toPagination(req.query);
  const filter = ((req.query as Record<string, string | undefined>).filter ?? 'all').toLowerCase();
  const unreadOnly = filter === 'unread' || filter === 'unread_all';

  const where = {
    userId: req.user!.id,
    ...(unreadOnly ? { read: false } : {}),
  };

  const [notifications, total, unread] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId: req.user!.id, read: false } }),
  ]);

  ok(res, {
    data: notifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      priority: n.priority,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    })),
    total,
    unread,
    page: skip === 0 ? 1 : Math.floor(skip / take) + 1,
    pageSize: take,
  });
}));

notificationRoutes.post('/:id/read', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.notification.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Notification not found', 'NOT_FOUND');
  await prisma.notification.update({ where: { id: existing.id }, data: { read: true } });
  ok(res, { ok: true });
}));

notificationRoutes.post('/read-all', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user!.id, read: false }, data: { read: true } });
  ok(res, { ok: true });
}));

notificationRoutes.delete('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.notification.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Notification not found', 'NOT_FOUND');
  await prisma.notification.delete({ where: { id: existing.id } });
  ok(res, { ok: true });
}));