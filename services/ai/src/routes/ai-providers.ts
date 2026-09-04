import { Router } from 'express';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import type { AIProviderType } from '@repo/contracts';
import {
  ApiError, asyncHandler, ok, paramId, validate, requireAuth,
  encryptSecret, maskKey, testProviderConnection, serializeAIProvider, type AuthRequest, type StoredProvider,
} from '@repo/backend';

function toStoredProvider(provider: { type: string; selectedModel: string | null; apiKeyEncrypted: string | null }): StoredProvider {
  return {
    type: provider.type,
    selectedModel: provider.selectedModel ?? '',
    apiKeyEncrypted: provider.apiKeyEncrypted ?? '',
  } as unknown as StoredProvider;
}

export const aiProviderRoutes = Router();

aiProviderRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const providers = await prisma.aIProvider.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'asc' },
  });
  ok(res, providers.map(serializeAIProvider));
}));

aiProviderRoutes.post('/', requireAuth, validate(validation.aiProviderSchema), asyncHandler(async (req: AuthRequest, res) => {
  const input = validation.aiProviderSchema.parse(req.body);
  const type = input.type as AIProviderType;

  const provider = await prisma.aIProvider.upsert({
    where: { userId_type: { userId: req.user!.id, type } },
    create: {
      userId: req.user!.id,
      type,
      label: input.label ?? null,
      status: 'testing',
      selectedModel: input.model,
      apiKeyEncrypted: encryptSecret(input.apiKey),
      apiKeyHint: maskKey(input.apiKey),
    },
    update: {
      label: input.label ?? null,
      status: 'testing',
      selectedModel: input.model,
      apiKeyEncrypted: encryptSecret(input.apiKey),
      apiKeyHint: maskKey(input.apiKey),
      lastTestedAt: null,
      lastTestResult: null,
      lastTestError: null,
    },
  });

  let updated = provider;
  const result = await testProviderConnection(toStoredProvider(provider));
  updated = await prisma.aIProvider.update({
    where: { id: provider.id },
    data: {
      status: result.ok ? 'connected' : 'error',
      lastTestedAt: new Date(),
      lastTestResult: result.ok ? 'success' : 'failed',
      lastTestError: result.ok ? null : result.message,
    },
  });

  ok(res, serializeAIProvider(updated), 201);
}));

aiProviderRoutes.post('/:id/test', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const provider = await prisma.aIProvider.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!provider) throw new ApiError(404, 'Provider not found', 'NOT_FOUND');

  const result = await testProviderConnection(toStoredProvider(provider));
  const updated = await prisma.aIProvider.update({
    where: { id: provider.id },
    data: {
      status: result.ok ? 'connected' : 'error',
      lastTestedAt: new Date(),
      lastTestResult: result.ok ? 'success' : 'failed',
      lastTestError: result.ok ? null : result.message,
    },
  });

  ok(res, serializeAIProvider(updated));
}));

aiProviderRoutes.delete('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const provider = await prisma.aIProvider.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!provider) throw new ApiError(404, 'Provider not found', 'NOT_FOUND');
  await prisma.aIProvider.delete({ where: { id: provider.id } });
  ok(res, { ok: true });
}));