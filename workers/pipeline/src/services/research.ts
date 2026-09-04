import { prisma } from '@repo/db';
import type { Prisma, AIProvider } from '@prisma/client';
import type { ResearchJobData } from '@repo/contracts';
import { chat, enqueueGenerate, createNotification, logger, type ChatMessage } from '@repo/backend';
import { recordUsage, traceActivity } from './trace.js';
import { parseJsonObject } from './util.js';

interface ResearchShape {
  overview: string;
  mission: string | null;
  products: string[];
  industry: string | null;
  technologies: string[];
  hiringInfo: string | null;
  recentNews: string | null;
  sources: { title: string; url: string; snippet: string }[];
  aiSummary: string;
}

export async function processResearch(data: ResearchJobData): Promise<void> {
  const { queueJobId, campaignId, companyId, userId } = data;

  try {
    await runResearch(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error({ companyId, error: message }, 'research job failed');
    await prisma.company.update({ where: { id: companyId }, data: { researchStatus: 'failed' } }).catch(() => undefined);
    await prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'failed', lastError: message } }).catch(() => undefined);
    await updateCampaignStatusAfterResearch(campaignId).catch(() => undefined);
    throw err;
  }
}

async function runResearch(data: ResearchJobData): Promise<void> {
  const { queueJobId, campaignId, companyId, userId } = data;

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!company || !campaign) throw new Error('Company or campaign not found');

  await Promise.all([
    prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'researching', currentStep: 'researching', startedAt: new Date(), worker: 'research-worker' } }),
    prisma.company.update({ where: { id: companyId }, data: { researchStatus: 'researching' } }),
    prisma.campaign.updateMany({ where: { id: campaignId, status: { in: ['draft', 'researching'] } }, data: { status: 'researching' } }),
  ]);

  traceActivity(
    userId,
    'research_started',
    `Researching ${company.name}`,
    company.name,
    campaign.name,
  );

  const provider = await pickProvider(userId, campaign.aiProviderId);

  let research: ResearchShape;

  if (provider) {
    try {
      const result = await chat(
        { ...provider, selectedModel: provider.selectedModel || '' } as never,
        researchMessages(company.name, company.website, company.industry, campaign.promptTemplate),
        90000,
      );
      const parsed = parseJsonObject<ResearchShape>(result.content);
      if (!parsed || !parsed.overview) throw new Error('Research response was not valid JSON');
      research = { ...parsed, industry: parsed.industry ?? company.industry ?? null, aiSummary: parsed.aiSummary ?? '' };
      await recordUsage({
        userId,
        providerId: provider.id,
        providerType: provider.type,
        model: result.model,
        campaignId,
        tokens: result.totalTokens,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        estimatedCost: result.estimatedCost,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.warn({ companyId, error: message }, 'AI research failed, falling back to mock');
      research = mockResearch(company.name, company.website, company.industry);
      await createNotification({
        userId,
        type: 'error',
        priority: 'low',
        title: `AI research failed for ${company.name}`,
        message,
      });
    }
  } else {
    research = mockResearch(company.name, company.website, company.industry);
    logger.debug({ companyId }, 'no AI provider, using mock research');
  }

  await prisma.researchResult.upsert({
    where: { companyId },
    create: {
      companyId,
      overview: research.overview,
      mission: research.mission,
      products: research.products,
      industry: research.industry ?? company.industry,
      technologies: research.technologies,
      hiringInfo: research.hiringInfo,
      recentNews: research.recentNews,
      sources: research.sources as unknown as Prisma.InputJsonValue,
      aiSummary: research.aiSummary,
    },
    update: {
      overview: research.overview,
      mission: research.mission,
      products: research.products,
      industry: research.industry ?? company.industry,
      technologies: research.technologies,
      hiringInfo: research.hiringInfo,
      recentNews: research.recentNews,
      sources: research.sources as unknown as Prisma.InputJsonValue,
      aiSummary: research.aiSummary,
      researchedAt: new Date(),
    },
  });

  await prisma.company.update({
    where: { id: companyId },
    data: { researchStatus: 'completed', lastResearchedAt: new Date() },
  });

  await traceActivity(
    userId,
    'research_completed',
    `${company.name} researched — ${research.products.length} products, ${research.sources.length} sources`,
    company.name,
    campaign.name,
  );
  await markQueueJobCompleted(queueJobId);
  await updateCampaignStatusAfterResearch(campaignId);

  await enqueueGenerate({ queueJobId, campaignId, companyId, userId });
}

async function pickProvider(userId: string, preferredId: string | null): Promise<AIProvider | null> {
  if (preferredId) {
    const preferred = await prisma.aIProvider.findFirst({ where: { id: preferredId, userId } });
    if (preferred) return preferred;
  }
  return prisma.aIProvider.findFirst({ where: { userId, status: 'connected' } });
}

function researchMessages(
  companyName: string,
  website: string,
  industry: string | null,
  promptTemplate: string,
): ChatMessage[] {
  return [
    {
      role: 'system',
      content:
        'You are a meticulous business researcher. Research the company and return ONLY a JSON object with this exact shape: ' +
        '{"overview":"2-3 sentence paragraph","mission":"one sentence or null","products":["..."] or [],"industry":"string or null","technologies":["..."] or [],"hiringInfo":"string or null","recentNews":"string or null","sources":[{"title":"...","url":"...","snippet":"..."}],"aiSummary":"one paragraph personalised for cold outreach"}',
    },
    {
      role: 'user',
      content: `Company: ${companyName}\nWebsite: ${website}\nIndustry: ${industry ?? 'unknown'}\nOutreach goal: ${promptTemplate || 'find a reason to personally connect'}\n\nReturn the JSON now.`,
    },
  ];
}

function mockResearch(name: string, website: string, industry: string | null): ResearchShape {
  const domain = website.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'unknown.com';
  const resolved = industry ?? guessIndustry(domain);
  return {
    overview: `${name} operates in the ${resolved} sector, with a public presence at ${domain}. It is an active organization focused on its core market.`,
    mission: null,
    products: [`${name} core offering`],
    industry: resolved,
    technologies: ['SaaS', 'Cloud'],
    hiringInfo: null,
    recentNews: null,
    sources: [{ title: domain, url: website, snippet: 'Official website' }],
    aiSummary: `Research profile for ${name} prepared offline (no AI provider connected). Review before sending.`,
  };
}

function guessIndustry(domain: string): string {
  const d = domain.toLowerCase();
  if (d.includes('health') || d.includes('med') || d.includes('bio')) return 'Healthcare';
  if (d.includes('fin') || d.includes('bank') || d.includes('pay')) return 'Fintech';
  if (d.includes('tech') || d.includes('soft') || d.includes('ai') || d.includes('data')) return 'Technology';
  if (d.includes('edu') || d.includes('learn')) return 'Education';
  return 'Business services';
}

export async function updateCampaignStatusAfterResearch(campaignId: string): Promise<void> {
  const groups = await prisma.company.groupBy({
    by: ['researchStatus'],
    where: { campaignId },
    _count: { researchStatus: true },
  });
  const remaining = groups
    .filter((g) => g.researchStatus === 'pending' || g.researchStatus === 'researching')
    .reduce((n, g) => n + g._count.researchStatus, 0);
  if (remaining > 0) return;

  const failed = groups.find((g) => g.researchStatus === 'failed')?._count.researchStatus ?? 0;
  await prisma.campaign.updateMany({
    where: { id: campaignId, status: { in: ['researching'] } },
    data: { status: failed > 0 ? 'failed' : 'generating' },
  });
}

export async function markQueueJobCompleted(queueJobId: string): Promise<void> {
  await prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'completed', currentStep: 'completed' } });
}

export type StoredProvider = AIProvider;