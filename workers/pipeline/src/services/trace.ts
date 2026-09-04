import { prisma } from '@repo/db';
import { recordActivity, createNotification, type ActivityInput, type NotificationInput } from '@repo/backend';

export function traceActivity(
  userId: string,
  type: ActivityInput['type'],
  message: string,
  company: string,
  campaignName: string | null,
): void {
  void recordActivity({ userId, type, message, company, campaignName });
}

export function traceNotification(input: NotificationInput): void {
  void createNotification(input);
}

export async function recordUsage(input: {
  userId: string;
  providerId: string | null;
  providerType: string;
  model: string;
  campaignId: string | null;
  tokens: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
}): Promise<void> {
  await prisma.aIUsageRecord.create({
    data: {
      userId: input.userId,
      providerId: input.providerId,
      providerType: input.providerType,
      model: input.model,
      campaignId: input.campaignId,
      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      totalTokens: input.tokens,
      estimatedCost: input.estimatedCost,
    },
  });
  if (input.campaignId) {
    await prisma.campaign.update({
      where: { id: input.campaignId },
      data: { cost: { increment: input.estimatedCost } },
    });
  }
}