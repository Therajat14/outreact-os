import type {
  AIProvider as PrismaAIProvider,
  Campaign as PrismaCampaign,
  Company as PrismaCompany,
  GeneratedEmail as PrismaGeneratedEmail,
  QueueJob as PrismaQueueJob,
  ResearchResult as PrismaResearchResult,
  User as PrismaUser,
} from "@prisma/client";
import type {
  AIProvider,
  AIModel,
  AuthUser,
  Campaign,
  Company,
  EmailRecord,
  EmailStatus,
  GeneratedEmail,
  ResearchResult,
  ResearchStatus,
  QueueJob,
  QueueJobStatus,
  QueueStep,
  CampaignTone,
} from "@repo/contracts";
import { availableModels } from "@repo/contracts";

export function serializeUser(user: PrismaUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
    onboardingCompleted: user.onboardingCompleted,
  };
}

export type SerializableCompany = PrismaCompany & {
  research?: PrismaResearchResult | null;
};

export function serializeResearch(
  research: PrismaResearchResult | null | undefined,
): ResearchResult | null {
  if (!research) return null;
  return {
    companyId: research.companyId,
    overview: research.overview,
    mission: research.mission,
    products: (research.products as string[]) ?? [],
    industry: research.industry,
    technologies: (research.technologies as string[]) ?? [],
    hiringInfo: research.hiringInfo,
    recentNews: research.recentNews,
    sources: (research.sources as unknown as ResearchResult["sources"]) ?? [],
    aiSummary: research.aiSummary,
    researchedAt: research.researchedAt.toISOString(),
  };
}

const researchStatus = (s: string): ResearchStatus => {
  const map: Record<string, ResearchStatus> = {
    pending: "pending",
    researching: "researching",
    completed: "completed",
    failed: "failed",
  };
  return map[s] ?? "pending";
};

export function serializeCompany(
  company: SerializableCompany,
  campaignName?: string,
): Company {
  return {
    id: company.id,
    campaignId: company.campaignId,
    name: company.name,
    website: company.website,
    industry: company.industry,
    recipientName: company.recipientName,
    recipientEmail: company.recipientEmail ?? undefined,
    linkedinUrl: company.linkedinUrl,
    researchStatus: researchStatus(company.researchStatus),
    researchResult: serializeResearch(company.research),
    lastResearchedAt: company.lastResearchedAt?.toISOString() ?? null,
    createdAt: company.createdAt.toISOString(),
    ...(campaignName ? { campaignName } : {}),
  };
}

const emailStatus = (s: string): EmailStatus => {
  const map: Record<string, EmailStatus> = {
    queued: "queued",
    sent: "sent",
    failed: "failed",
    bounced: "bounced",
    replied: "replied",
    draft: "draft",
    approved: "approved",
    rejected: "rejected",
    pending_review: "pending_review",
    pending: "pending",
  };
  return map[s] ?? "pending_review";
};

export function serializeEmail<
  T extends PrismaGeneratedEmail & {
    timeline?: {
      id: string;
      event: string;
      detail: string | null;
      timestamp: Date;
    }[];
  },
>(
  email: T & { approvedBy?: string | null },
  campaignName?: string,
): GeneratedEmail | EmailRecord {
  const base = {
    id: email.id,
    campaignId: email.campaignId,
    companyId: email.companyId,
    recipientName: email.recipientName,
    recipientEmail: email.recipientEmail,
    companyName: email.companyName,
    subject: email.subject,
    body: email.body,
    status: emailStatus(email.status),
    aiProviderId: email.aiProviderId ?? "",
    aiModel: email.aiModel ?? "",
    tokensUsed: email.tokensUsed,
    generatedAt: email.generatedAt.toISOString(),
    sentAt: email.sentAt?.toISOString() ?? null,
    approvedAt: email.approvedAt?.toISOString() ?? null,
    approvedBy: email.approvedBy ?? null,
    edited: email.edited,
    timeline:
      email.timeline?.map((e) => ({
        id: e.id,
        event: e.event,
        timestamp: e.timestamp.toISOString(),
        detail: e.detail,
      })) ?? [],
  };
  return campaignName ? { ...base, campaignName } : base;
}

export function serializeCampaign(
  campaign: PrismaCampaign & {
    emails?: PrismaGeneratedEmail[];
    companies?: PrismaCompany[];
  },
): Campaign {
  const emails = campaign.emails ?? [];
  const emailsGenerated = emails.length;
  const sent = emails.filter((e) =>
    ["sent", "replied"].includes(e.status),
  ).length;
  const replied = emails.filter((e) => e.status === "replied").length;
  const bounced = emails.filter((e) => e.status === "bounced").length;
  const opened = emails.filter((e) => e.openedAt !== null).length;
  const openRate = sent > 0 ? (opened / sent) * 100 : 0;
  const bounceRate = sent > 0 ? (bounced / sent) * 100 : 0;
  const replyRate = sent > 0 ? (replied / sent) * 100 : 0;

  return {
    id: campaign.id,
    name: campaign.name,
    status: campaign.status as Campaign["status"],
    totalCompanies: campaign.totalCompanies,
    emailsGenerated,
    emailsSent: campaign.emailsSent,
    replies: replied,
    openRate,
    bounceRate,
    replyRate,
    cost: campaign.cost,
    createdAt: campaign.createdAt.toISOString(),
    updatedAt: campaign.updatedAt.toISOString(),
    dailyLimit: campaign.dailyLimit,
    emailDelay: campaign.emailDelay,
    workingHoursStart: campaign.workingHoursStart ?? undefined,
    workingHoursEnd: campaign.workingHoursEnd ?? undefined,
    timezone: campaign.timezone ?? undefined,
    promptTemplate: campaign.promptTemplate,
    tone: campaign.tone as CampaignTone,
    aiProviderId: campaign.aiProviderId,
    emailAccountId: campaign.emailAccountId,
    profileId: campaign.profileId,
    followupEnabled: campaign.followupEnabled,
    followupDelayDays: campaign.followupDelayDays ?? undefined,
    followupMaxSteps: campaign.followupMaxSteps ?? undefined,
  };
}

export function serializeAIProvider(provider: PrismaAIProvider): AIProvider {
  return {
    id: provider.id,
    type: provider.type as AIProvider["type"],
    label: provider.label,
    status: provider.status as AIProvider["status"],
    selectedModel: provider.selectedModel,
    maskedKey: provider.apiKeyHint,
    lastTestedAt: provider.lastTestedAt?.toISOString() ?? null,
    lastTestResult: provider.lastTestResult as "success" | "failed" | null,
    lastTestError: provider.lastTestError,
    createdAt: provider.createdAt.toISOString(),
    availableModels: availableModels(
      provider.type as AIProvider["type"],
    ) as AIModel[],
  };
}

const queueStatus = (s: string): QueueJobStatus => {
  const map: Record<string, QueueJobStatus> = {
    queued: "queued",
    researching: "researching",
    generating: "generating",
    waiting: "waiting",
    sending: "sending",
    completed: "completed",
    failed: "failed",
  };
  return map[s] ?? "queued";
};

export function serializeQueueJob(
  job: PrismaQueueJob,
  campaignName: string,
): QueueJob {
  return {
    id: job.id,
    campaignId: job.campaignId,
    campaignName,
    company: job.company,
    recipient: job.recipient,
    currentStep: job.currentStep,
    status: queueStatus(job.status),
    worker: job.worker,
    startedAt: job.startedAt?.toISOString() ?? null,
    retryCount: job.retryCount,
    lastError: job.lastError,
  };
}

export function mapStep(status: string): QueueStep {
  const map: Record<string, QueueStep> = {
    queued: "queued",
    researching: "researching",
    generating: "generating",
    awaiting_approval: "awaiting_approval",
    waiting: "awaiting_approval",
    sending: "sending",
    completed: "completed",
    failed: "failed",
  };
  return map[status] ?? "queued";
}
