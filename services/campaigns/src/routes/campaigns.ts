import { Router } from 'express';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import {
  ApiError, asyncHandler, ok, paginated, paramId, toPagination, validate, requireAuth,
  serializeCampaign, serializeCompany, type AuthRequest,
} from '@repo/backend';
import { createCampaignFromInput, duplicateCampaign } from '../services/campaign.service.js';

export const campaignRoutes = Router();

const STATUS_ENUM = ['draft', 'researching', 'generating', 'ready', 'running', 'paused', 'completed', 'failed', 'active'] as const;

const listSchema = validation.listQuerySchema.extend({ status: validation.listQuerySchema.shape.status.optional(), search: validation.listQuerySchema.shape.search.optional() });

campaignRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const { search, status } = listSchema.parse(req.query);
  const userId = req.user!.id;

  const where = {
    userId,
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
    ...(status ? { status: status as (typeof STATUS_ENUM)[number] } : {}),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: { emails: true, companies: true },
    }),
    prisma.campaign.count({ where }),
  ]);

  paginated(res, { data: campaigns.map(serializeCampaign), total, page, pageSize });
}));

campaignRoutes.get('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await prisma.campaign.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
    include: { emails: true, companies: true },
  });
  if (!campaign) throw new ApiError(404, 'Campaign not found', 'NOT_FOUND');
  ok(res, serializeCampaign(campaign));
}));

campaignRoutes.post('/', requireAuth, validate(validation.campaignCreateSchema), asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await createCampaignFromInput(req.user!.id, req.body);
  const full = await prisma.campaign.findUnique({ where: { id: campaign.id }, include: { emails: true, companies: true } });
  ok(res, serializeCampaign(full!), 201);
}));

campaignRoutes.get('/:id/companies', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await prisma.campaign.findFirst({ where: { id: paramId(req), userId: req.user!.id }, select: { id: true, name: true } });
  if (!campaign) throw new ApiError(404, 'Campaign not found', 'NOT_FOUND');

  const { page, pageSize, skip, take } = toPagination(req.query);
  const where = { campaignId: campaign.id };
  const [companies, total] = await Promise.all([
    prisma.company.findMany({ where, orderBy: { createdAt: 'asc' }, skip, take, include: { research: true } }),
    prisma.company.count({ where }),
  ]);

  res.json({
    data: { data: companies.map((c) => serializeCompany(c, campaign.name)), total, page, pageSize },
    error: null,
  });
}));

campaignRoutes.post('/:id/pause', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await prisma.campaign.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!campaign) throw new ApiError(404, 'Campaign not found', 'NOT_FOUND');
  const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'paused' }, include: { emails: true, companies: true } });
  ok(res, serializeCampaign(updated));
}));

campaignRoutes.post('/:id/resume', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await prisma.campaign.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!campaign) throw new ApiError(404, 'Campaign not found', 'NOT_FOUND');
  const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'running' }, include: { emails: true, companies: true } });
  ok(res, serializeCampaign(updated));
}));

campaignRoutes.post('/:id/duplicate', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const copy = await duplicateCampaign(req.user!.id, paramId(req));
  const full = await prisma.campaign.findUnique({ where: { id: copy.id }, include: { emails: true, companies: true } });
  ok(res, serializeCampaign(full!), 201);
}));

campaignRoutes.delete('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const campaign = await prisma.campaign.findFirst({ where: { id: paramId(req), userId: req.user!.id } });
  if (!campaign) throw new ApiError(404, 'Campaign not found', 'NOT_FOUND');
  await prisma.campaign.delete({ where: { id: campaign.id } });
  ok(res, { ok: true });
}));