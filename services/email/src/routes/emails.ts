import { Router } from 'express';
import { prisma } from '@repo/db';
import {
  ApiError, asyncHandler, ok, paginated, paramId, toPagination, requireAuth,
  serializeEmail, enqueueSend, recordActivity, createNotification, type AuthRequest,
} from '@repo/backend';

export const emailRoutes = Router();

const STATUS_FILTERS = ['sent', 'replied', 'pending', 'bounced', 'failed'] as const;

emailRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const q = req.query as Record<string, string | undefined>;
  const search = q.search?.trim();
  const status = q.status as (typeof STATUS_FILTERS)[number] | undefined;

  const statusMap: Record<string, string> = {
    sent: 'sent', replied: 'replied', pending: 'pending_review', bounced: 'bounced', failed: 'failed',
  };

  const where: Record<string, unknown> = { userId: req.user!.id };

  if (search) {
    where.OR = [
      { recipientName: { contains: search, mode: 'insensitive' } },
      { recipientEmail: { contains: search, mode: 'insensitive' } },
      { companyName: { contains: search, mode: 'insensitive' } },
      { subject: { contains: search, mode: 'insensitive' } },
      ...(search.includes('@') ? [{ recipientEmail: { contains: search, mode: 'insensitive' } }] : []),
    ];
  }
  if (status && statusMap[status]) where.status = statusMap[status];

  const [emails, total] = await Promise.all([
    prisma.generatedEmail.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: { campaign: { select: { name: true } }, timeline: { orderBy: { timestamp: 'asc' } } },
    }),
    prisma.generatedEmail.count({ where }),
  ]);

  paginated(res, {
    data: emails.map((e) => serializeEmail(e, e.campaign.name)),
    total,
    page,
    pageSize,
  });
}));

emailRoutes.get('/stats/summary', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const [sent, replied, pending, bounced, failed] = await Promise.all([
    prisma.generatedEmail.count({ where: { userId, status: 'sent' } }),
    prisma.generatedEmail.count({ where: { userId, status: 'replied' } }),
    prisma.generatedEmail.count({ where: { userId, status: 'pending_review' } }),
    prisma.generatedEmail.count({ where: { userId, status: 'bounced' } }),
    prisma.generatedEmail.count({ where: { userId, status: 'failed' } }),
  ]);
  ok(res, { sent, replied, pending, bounced, failed });
}));

emailRoutes.get('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const email = await prisma.generatedEmail.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
    include: { campaign: { select: { name: true } }, timeline: { orderBy: { timestamp: 'asc' } } },
  });
  if (!email) throw new ApiError(404, 'Email not found', 'NOT_FOUND');
  ok(res, serializeEmail(email, email.campaign.name));
}));

emailRoutes.post('/:id/approve', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const email = await prisma.generatedEmail.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!email) throw new ApiError(404, 'Email not found', 'NOT_FOUND');
  if (email.status !== 'pending_review' && email.status !== 'draft') {
    throw new ApiError(400, 'Email is not pending review', 'BAD_STATE');
  }

  const account = await prisma.emailAccount.findFirst({ where: { userId: req.user!.id, status: 'connected' } });

  const queueJob = await prisma.queueJob.create({
    data: {
      userId: req.user!.id,
      campaignId: email.campaignId,
      emailId: email.id,
      company: email.companyName,
      recipient: email.recipientEmail,
      currentStep: 'queued',
      status: 'queued',
    },
  });

  const updated = await prisma.generatedEmail.update({
    where: { id: email.id },
    data: {
      status: 'queued',
      approvedAt: new Date(),
      approvedBy: req.user!.id,
      timeline: { create: [{ event: 'email_approved', detail: `Approved by ${req.user!.id}` }] },
    },
    include: { campaign: { select: { name: true } }, timeline: { orderBy: { timestamp: 'asc' } } },
  });

  if (account) {
    await enqueueSend({
      userId: req.user!.id,
      campaignId: email.campaignId,
      companyId: email.companyId,
      emailId: email.id,
      queueJobId: queueJob.id,
    });
  } else {
    await recordActivity({
      userId: req.user!.id,
      type: 'email_sent',
      message: `Emailed ${email.companyName} (dry-run, no email account connected)`,
      company: email.companyName,
      campaignName: null,
    });
    await createNotification({
      userId: req.user!.id,
      type: 'info',
      title: 'Email approved',
      message: `"${email.subject}" queued for ${email.companyName}`,
    });
  }

  ok(res, serializeEmail(updated, updated.campaign.name));
}));

emailRoutes.post('/:id/reject', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const email = await prisma.generatedEmail.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!email) throw new ApiError(404, 'Email not found', 'NOT_FOUND');

  const updated = await prisma.generatedEmail.update({
    where: { id: email.id },
    data: {
      status: 'rejected',
      timeline: { create: [{ event: 'email_rejected', detail: 'Rejected by user' }] },
    },
    include: { campaign: { select: { name: true } }, timeline: { orderBy: { timestamp: 'asc' } } },
  });

  await recordActivity({
    userId: req.user!.id,
    type: 'email_rejected',
    message: `Rejected email to ${email.companyName}`,
    company: email.companyName,
    campaignName: null,
  });

  ok(res, serializeEmail(updated, updated.campaign.name));
}));

emailRoutes.post('/:id/regenerate', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const email = await prisma.generatedEmail.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!email) throw new ApiError(404, 'Email not found', 'NOT_FOUND');

  const updated = await prisma.generatedEmail.update({
    where: { id: email.id },
    data: { status: 'pending_review', timeline: { create: [{ event: 'email_regenerated', detail: 'Regeneration requested' }] } },
    include: { campaign: { select: { name: true } }, timeline: { orderBy: { timestamp: 'asc' } } },
  });

  ok(res, serializeEmail(updated, updated.campaign.name));
}));