import { Router } from 'express';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import { ApiError, asyncHandler, ok, paginated, paramId, toPagination, requireAuth, serializeCompany, type AuthRequest } from '@repo/backend';

export const companyRoutes = Router();

companyRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { page, pageSize, skip, take } = toPagination(req.query);
  const query = validation.listQuerySchema.pick({ search: true, status: true }).parse(req.query);

  const where = {
    campaign: { userId: req.user!.id },
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' as const } },
            { website: { contains: query.search, mode: 'insensitive' as const } },
            ...(query.search.includes('@') ? [{ recipientEmail: { contains: query.search, mode: 'insensitive' as const } }] : []),
          ],
        }
      : {}),
    ...(query.status ? { researchStatus: query.status } : {}),
  };

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: { research: true, campaign: { select: { name: true } } },
    }),
    prisma.company.count({ where }),
  ]);

  paginated(res, { data: companies.map((c) => serializeCompany(c, c.campaign.name)), total, page, pageSize });
}));

companyRoutes.get('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const company = await prisma.company.findFirst({
    where: { id: paramId(req), campaign: { userId: req.user!.id } },
    include: {
      research: true,
      campaign: { select: { name: true } },
      emails: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { timeline: { orderBy: { timestamp: 'asc' } } },
      },
    },
  });
  if (!company) throw new ApiError(404, 'Company not found', 'NOT_FOUND');
  ok(res, { ...serializeCompany(company, company.campaign.name), emails: company.emails });
}));