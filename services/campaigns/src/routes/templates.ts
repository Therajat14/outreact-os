import { Router } from 'express';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import { ApiError, asyncHandler, ok, paginated, paramId, toPagination, validate, requireAuth, type AuthRequest } from '@repo/backend';

export const templateRoutes = Router();

templateRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const { search } = validation.listQuerySchema.pick({ search: true }).parse(req.query);
  const where = {
    userId: req.user!.id,
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [templates, total] = await Promise.all([
    prisma.emailTemplate.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.emailTemplate.count({ where }),
  ]);
  paginated(res, {
    data: templates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description ?? undefined,
      category: (t.category as EmailTemplateCategory) ?? undefined,
      subject: t.subject,
      body: t.body,
      tone: (t.tone as Tone) ?? undefined,
      usageCount: t.usageCount,
      isDefault: t.isDefault,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })),
    total,
    page,
    pageSize,
  });
}));

type EmailTemplateCategory = 'job_application' | 'internship' | 'recruiter_outreach' | 'startup_outreach' | 'referral_request' | 'networking' | 'custom';
type Tone = 'professional' | 'friendly' | 'technical' | 'concise';

templateRoutes.post('/', requireAuth, validate(validation.templateSchema), asyncHandler(async (req: AuthRequest, res) => {
  const t = await prisma.emailTemplate.create({
    data: {
      userId: req.user!.id,
      name: req.body.name,
      description: req.body.description ?? null,
      category: req.body.category ?? null,
      subject: req.body.subject,
      body: req.body.body,
      tone: req.body.tone ?? null,
      isDefault: req.body.isDefault ?? false,
    },
  });
  ok(res, t, 201);
}));

templateRoutes.put('/:id', requireAuth, validate(validation.templateSchema), asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.emailTemplate.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Template not found', 'NOT_FOUND');
  const t = await prisma.emailTemplate.update({
    where: { id: existing.id },
    data: {
      name: req.body.name,
      description: req.body.description ?? existing.description,
      category: req.body.category ?? existing.category,
      subject: req.body.subject,
      body: req.body.body,
      tone: req.body.tone ?? existing.tone,
      isDefault: req.body.isDefault ?? existing.isDefault,
    },
  });
  ok(res, t);
}));

templateRoutes.delete('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.emailTemplate.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Template not found', 'NOT_FOUND');
  await prisma.emailTemplate.delete({ where: { id: existing.id } });
  ok(res, { ok: true });
}));