import { prisma } from '@repo/db';
import type { AIProvider } from '@prisma/client';
import type { GenerateJobData } from '@repo/contracts';
import { chat, createNotification, logger } from '@repo/backend';
import { recordUsage, traceActivity } from './trace.js';
import { parseJsonObject } from './util.js';

interface EmailShape {
  subject: string;
  body: string;
}

const TONE_SUBJECTS: Record<string, string> = {
  professional: 'Quick introduction and how I can help {{company}}',
  friendly: 'Hey there, wanted to say hi from my research on {{company}}',
  technical: 'A technical perspective on {{company}}',
  concise: '{{company}} — a thought',
};

export async function processGenerate(data: GenerateJobData): Promise<void> {
  const { queueJobId, campaignId, companyId, userId } = data;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { research: true },
  });
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!company || !campaign) throw new Error('Company or campaign not found');

  await Promise.all([
    prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'generating', currentStep: 'generating', startedAt: new Date(), worker: 'generate-worker' } }),
    prisma.campaign.updateMany({ where: { id: campaignId, status: { in: ['researching', 'generating'] } }, data: { status: 'generating' } }),
  ]);

  traceActivity(
    userId,
    'generation_started',
    `Writing email for ${company.name}`,
    company.name,
    campaign.name,
  );

  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  const provider = await pickProvider(userId, campaign.aiProviderId);

  const senderProfile = profile
    ? {
        fullName: profile.fullName,
        jobTitle: profile.jobTitle,
        location: profile.location,
        bio: profile.bio,
        skills: ((profile.skills as string[] | null) ?? []).join(', '),
      }
    : null;

  const research = company.research
    ? {
        overview: company.research.overview,
        aiSummary: company.research.aiSummary,
        products: (company.research.products as string[] | null) ?? [],
        technologies: (company.research.technologies as string[] | null) ?? [],
      }
    : null;

  let email: EmailShape;
  let model = 'mock';
  let tokens = 0;
  let cost = 0;
  let providerId: string | null = null;
  let providerType = 'mock';
  let inputTokens = 0;
  let outputTokens = 0;

  if (provider) {
    try {
      const result = await chat(
        { ...provider, selectedModel: provider.selectedModel || '' } as never,
        generationMessages(company, research, campaign, senderProfile),
        90000,
      );
      const parsed = parseJsonObject<EmailShape>(result.content);
      if (!parsed || !parsed.subject || !parsed.body) throw new Error('Generation response was not valid JSON');
      email = parsed;
      model = result.model;
      tokens = result.totalTokens;
      cost = result.estimatedCost;
      providerId = provider.id;
      providerType = provider.type;
      inputTokens = result.inputTokens;
      outputTokens = result.outputTokens;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.warn({ companyId, error: message }, 'AI generation failed, falling back to template');
      email = templateEmail(company, research, campaign);
      await createNotification({
        userId,
        type: 'error',
        priority: 'low',
        title: `AI generation failed for ${company.name}`,
        message,
      });
    }
  } else {
    email = templateEmail(company, research, campaign);
  }

  const existing = await prisma.generatedEmail.findFirst({
    where: { companyId, status: { in: ['pending_review', 'draft'] } },
  });

  const generated = existing
    ? await prisma.generatedEmail.update({
        where: { id: existing.id },
        data: {
          subject: email.subject,
          body: email.body,
          status: 'pending_review',
          aiModel: model,
          aiProviderId: providerId,
          tokensUsed: tokens,
          inputTokens,
          outputTokens,
          estimatedCost: cost,
        },
      })
    : await prisma.generatedEmail.create({
        data: {
          userId,
          campaignId,
          companyId,
          recipientName: company.recipientName ?? company.name,
          recipientEmail: company.recipientEmail ?? '',
          companyName: company.name,
          subject: email.subject,
          body: email.body,
          status: 'pending_review',
          aiModel: model,
          aiProviderId: providerId,
          tokensUsed: tokens,
          inputTokens,
          outputTokens,
          estimatedCost: cost,
        },
      });

  await recordUsage({
    userId,
    providerId,
    providerType,
    model,
    campaignId,
    tokens,
    inputTokens,
    outputTokens,
    estimatedCost: cost,
  });

  await prisma.queueJob.update({ where: { id: queueJobId }, data: { status: 'completed', currentStep: 'completed', emailId: generated.id } });

  traceActivity(
    userId,
    'email_generated',
    `Email drafted for ${company.name} — "${generated.subject}"`,
    company.name,
    campaign.name,
  );

  await updateCampaignStatusAfterGeneration(campaignId);
}

async function pickProvider(userId: string, preferredId: string | null): Promise<AIProvider | null> {
  if (preferredId) {
    const preferred = await prisma.aIProvider.findFirst({ where: { id: preferredId, userId } });
    if (preferred) return preferred;
  }
  return prisma.aIProvider.findFirst({ where: { userId, status: 'connected' } });
}

function generationMessages(
  company: { name: string; website: string; recipientName: string | null },
  research: { overview: string; products: string[]; technologies: string[]; aiSummary: string } | null,
  campaign: { promptTemplate: string; tone: string | null },
  profile: { fullName: string; jobTitle: string; location: string; bio: string | null; skills: string } | null,
): import('@repo/backend').ChatMessage[] {
  const recipient = company.recipientName ?? company.name;
  const senderBio = profile
    ? `${profile.fullName}, ${profile.jobTitle} (${profile.location}). ${profile.bio ?? ''} Skills: ${profile.skills}`
    : 'An experienced professional';
  return [
    {
      role: 'system',
      content:
        `You write personalized cold outreach emails. Write in a ${campaign.tone ?? 'professional'} tone. ` +
        'Return ONLY JSON: {"subject":"max 8 words","body":"2-4 short paragraphs, plain text, personal and specific, ends with a call to action"}. ' +
        'Do not include placeholders or markdown.',
    },
    {
      role: 'user',
      content:
        `Recipient: ${recipient}\nCompany: ${company.name} (${company.website})\n\nResearch:\n${research?.overview ?? ''}\nProducts: ${(research?.products ?? []).join(', ')}\nTech: ${(research?.technologies ?? []).join(', ')}\nContext: ${research?.aiSummary ?? ''}\n\nSender: ${senderBio}\nCampaign prompt: ${campaign.promptTemplate}\n\nReturn the JSON now.`,
    },
  ];
}

function templateEmail(
  company: { name: string; recipientName: string | null },
  research: { overview: string; aiSummary: string; products: string[] } | null,
  campaign: { promptTemplate: string; tone: string | null },
): EmailShape {
  const recipient = company.recipientName ?? 'there';
  const tone = campaign.tone ?? 'professional';
  const subject = (TONE_SUBJECTS[tone] ?? 'Quick introduction and how I can help {{company}}')
    .replace('{{company}}', company.name);

  const promptLine = campaign.promptTemplate.replace(/\{\{company\}\}/g, company.name);
  const productLine = research?.products?.length
    ? (research.products[0] ?? 'your core offering')
    : 'your core offering';

  const intro = research?.overview ? ` ${research.overview}` : ` I've been following ${company.name} for a while.`;
  const body = [
    `Hi ${recipient},`,
    '',
    promptLine,
    '',
    `I came across ${company.name} while looking at ${productLine}, and I'd love to connect.${intro}`.trim(),
    '',
    'Would you be open to a quick chat this week?',
    '',
    'Best regards,',
  ].join('\n');

  return { subject, body };
}

async function updateCampaignStatusAfterGeneration(campaignId: string): Promise<void> {
  const companies = await prisma.company.findMany({
    where: { campaignId },
    select: { id: true, researchStatus: true },
  });
  const withoutEmail = await prisma.company.count({
    where: { campaignId, emails: { none: { status: { in: ['pending_review', 'draft'] } } } },
  });
  const failedResearch = companies.filter((c) => c.researchStatus === 'failed').length;

  if (withoutEmail === 0) {
    await prisma.campaign.updateMany({
      where: { id: campaignId, status: { in: ['generating'] } },
      data: { status: failedResearch > 0 ? 'failed' : 'ready' },
    });
  }
}