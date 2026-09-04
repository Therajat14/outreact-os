import type { Prisma, CsvUpload } from '@prisma/client';
import type { CsvCompanyRow } from './csv.service.js';
import { prisma } from '@repo/db';
import { enqueueResearch } from '@repo/backend';
import { logger } from '@repo/backend';
import type { CampaignCreateInput } from '@repo/contracts';

export async function createCampaignFromInput(userId: string, input: CampaignCreateInput): Promise<Prisma.CampaignGetPayload<{}>> {
  let csvRows: CsvCompanyRow[] = [];

  if (input.csvFileId) {
    const upload = await prisma.csvUpload.findFirst({
      where: { id: input.csvFileId, userId },
    });
    if (!upload) {
      const error = new Error('CSV file not found');
      (error as Error & { status?: number }).status = 404;
      throw error;
    }
    csvRows = (upload.companies as unknown as CsvCompanyRow[] | undefined) ?? [];
  }

  const campaign = await prisma.campaign.create({
    data: {
      userId,
      name: input.name,
      status: 'draft',
      dailyLimit: input.dailyLimit,
      emailDelay: input.emailDelay,
      workingHoursStart: input.workingHoursStart,
      workingHoursEnd: input.workingHoursEnd,
      timezone: input.timezone,
      promptTemplate: input.promptTemplate,
      tone: input.tone,
      aiProviderId: input.aiProviderId ?? null,
      emailAccountId: input.emailAccountId ?? null,
      profileId: input.profileId ?? null,
      followupEnabled: input.followupEnabled,
      followupDelayDays: input.followupDelayDays,
      followupMaxSteps: input.followupMaxSteps,
    },
  });

  const queueJobs: { queueJobId: string; companyId: string }[] = [];

  for (const row of csvRows) {
    const company = await prisma.company.create({
      data: {
        campaignId: campaign.id,
        name: row.companyName,
        website: row.website,
        industry: row.industry,
        recipientName: row.recipientName,
        recipientEmail: row.recipientEmail,
        linkedinUrl: row.linkedinUrl,
        researchStatus: 'pending',
      },
    });

    const queueJob = await prisma.queueJob.create({
      data: {
        userId,
        campaignId: campaign.id,
        companyId: company.id,
        company: company.name,
        recipient: company.recipientName ?? company.name,
        currentStep: 'queued',
        status: 'queued',
      },
    });

    queueJobs.push({ queueJobId: queueJob.id, companyId: company.id });
  }

  await prisma.campaign.update({
    where: { id: campaign.id },
    data: { totalCompanies: queueJobs.length },
  });

  // Pipeline kickoff: enqueue research for every target company. The workers
  // (workers/pipeline) consume these queues and drive research → generation.
  if (queueJobs.length > 0) {
    for (const job of queueJobs) {
      await enqueueResearch({ userId, campaignId: campaign.id, companyId: job.companyId, queueJobId: job.queueJobId });
    }
    await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'researching' } });
  }

  logger.info({ campaignId: campaign.id, companies: queueJobs.length }, 'campaign created');

  return campaign;
}

export async function duplicateCampaign(userId: string, campaignId: string): Promise<Prisma.CampaignGetPayload<{}>> {
  const source = await prisma.campaign.findFirst({
    where: { id: campaignId, userId },
    include: { companies: true },
  });
  if (!source) {
    const error = new Error('Campaign not found');
    (error as Error & { status?: number }).status = 404;
    throw error;
  }

  const copy = await prisma.campaign.create({
    data: {
      userId,
      name: `${source.name} (copy)`,
      status: 'draft',
      dailyLimit: source.dailyLimit,
      emailDelay: source.emailDelay,
      workingHoursStart: source.workingHoursStart,
      workingHoursEnd: source.workingHoursEnd,
      timezone: source.timezone,
      promptTemplate: source.promptTemplate,
      tone: source.tone,
      aiProviderId: source.aiProviderId,
      emailAccountId: source.emailAccountId,
      profileId: source.profileId,
      followupEnabled: source.followupEnabled,
      followupDelayDays: source.followupDelayDays,
      followupMaxSteps: source.followupMaxSteps,
    },
  });

  const jobIds: { queueJobId: string; companyId: string }[] = [];
  for (const company of source.companies) {
    const newCompany = await prisma.company.create({
      data: {
        campaignId: copy.id,
        name: company.name,
        website: company.website,
        industry: company.industry,
        recipientName: company.recipientName,
        recipientEmail: company.recipientEmail,
        linkedinUrl: company.linkedinUrl,
        researchStatus: 'pending',
      },
    });
    const queueJob = await prisma.queueJob.create({
      data: {
        userId,
        campaignId: copy.id,
        companyId: newCompany.id,
        company: newCompany.name,
        recipient: newCompany.recipientName ?? newCompany.name,
        currentStep: 'queued',
        status: 'queued',
      },
    });
    jobIds.push({ queueJobId: queueJob.id, companyId: newCompany.id });
  }

  await prisma.campaign.update({
    where: { id: copy.id },
    data: { totalCompanies: jobIds.length, status: jobIds.length > 0 ? 'researching' : 'draft' },
  });

  for (const job of jobIds) {
    await enqueueResearch({ userId, campaignId: copy.id, companyId: job.companyId, queueJobId: job.queueJobId });
  }

  return copy;
}

export function parseUploadCompanies(upload: CsvUpload): CsvCompanyRow[] {
  return (upload.companies as unknown as CsvCompanyRow[] | undefined) ?? [];
}