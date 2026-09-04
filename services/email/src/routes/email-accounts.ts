import { Router } from 'express';
import { prisma } from '@repo/db';
import { nanoid } from 'nanoid';
import {
  ApiError, asyncHandler, ok, paramId, requireAuth,
  encryptSecret, redis, createNotification, type AuthRequest,
} from '@repo/backend';

export const emailAccountRoutes = Router();

const GMAIL = {
  auth: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
  scope: 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly',
};
const OUTLOOK = {
  auth: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  token: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scope: 'Mail.Send Mail.Read offline_access User.Read',
};

emailAccountRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const accounts = await prisma.emailAccount.findMany({
    where: { userId: req.user!.id },
    orderBy: { connectedAt: 'desc' },
  });
  ok(res, accounts.map((a) => ({
    id: a.id,
    type: a.type,
    email: a.email,
    status: a.status,
    connectedAt: a.connectedAt.toISOString(),
    lastSyncAt: a.lastSyncAt?.toISOString() ?? null,
  })));
}));

emailAccountRoutes.post('/connect', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const type = (req.body?.type as string | undefined) ?? 'gmail';
  if (type !== 'gmail' && type !== 'outlook') {
    throw new ApiError(400, 'Unsupported account type', 'BAD_TYPE');
  }

  const clientId = type === 'gmail' ? process.env.GMAIL_OAUTH_CLIENT_ID : process.env.OUTLOOK_OAUTH_CLIENT_ID;
  const redirectUri = type === 'gmail' ? process.env.GMAIL_OAUTH_REDIRECT_URI : process.env.OUTLOOK_OAUTH_REDIRECT_URI;
  const config = type === 'gmail' ? GMAIL : OUTLOOK;

  if (!clientId || !redirectUri) {
    throw new ApiError(501, `${type} OAuth is not configured on this server`, 'NOT_CONFIGURED');
  }

  const state = nanoid(24);
  await redis.set(`oauth:${state}`, JSON.stringify({ userId: req.user!.id, type }), 'EX', 600);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: config.scope,
    access_type: type === 'gmail' ? 'offline' : '',
    prompt: 'consent',
    state,
  });

  ok(res, { url: `${config.auth}?${params.toString()}` });
}));

emailAccountRoutes.post('/callback', asyncHandler(async (req, res) => {
  const { code, state } = req.body as { code?: string; state?: string };
  if (!code || !state) throw new ApiError(400, 'Missing code or state', 'BAD_REQUEST');

  const raw = await redis.get(`oauth:${state}`);
  await redis.del(`oauth:${state}`);
  if (!raw) throw new ApiError(400, 'Invalid or expired OAuth state', 'BAD_STATE');
  const { userId, type } = JSON.parse(raw) as { userId: string; type: 'gmail' | 'outlook' };

  const clientId = type === 'gmail' ? process.env.GMAIL_OAUTH_CLIENT_ID! : process.env.OUTLOOK_OAUTH_CLIENT_ID!;
  const clientSecret = type === 'gmail' ? process.env.GMAIL_OAUTH_CLIENT_SECRET! : process.env.OUTLOOK_OAUTH_CLIENT_SECRET!;
  const redirectUri = type === 'gmail' ? process.env.GMAIL_OAUTH_REDIRECT_URI! : process.env.OUTLOOK_OAUTH_REDIRECT_URI!;
  const config = type === 'gmail' ? GMAIL : OUTLOOK;

  const tokenRes = await fetch(config.token, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  });
  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    email?: string;
    error?: string;
  };
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new ApiError(400, tokenData.error ?? 'Token exchange failed', 'OAUTH_FAILED');
  }

  const email = type === 'gmail'
    ? await fetchEmailFromGmail(tokenData.access_token)
    : await fetchEmailFromOutlook(tokenData.access_token);

  const account = await prisma.emailAccount.upsert({
    where: {
      userId_type: { userId, type },
    },
    create: {
      userId,
      type,
      email,
      status: 'connected',
      accessTokenEncrypted: tokenData.access_token ? encryptSecret(tokenData.access_token) : null,
      refreshTokenEncrypted: tokenData.refresh_token ? encryptSecret(tokenData.refresh_token) : null,
      connectedAt: new Date(),
    },
    update: {
      email,
      status: 'connected',
      accessTokenEncrypted: tokenData.access_token ? encryptSecret(tokenData.access_token) : null,
      refreshTokenEncrypted: tokenData.refresh_token ? encryptSecret(tokenData.refresh_token) : null,
      lastSyncAt: new Date(),
    },
  });

  await createNotification({
    userId,
    type: 'success',
    title: `${type} connected`,
    message: `Signed in as ${account.email}`,
  });

  ok(res, { id: account.id, type: account.type, email: account.email, status: account.status });
}));

emailAccountRoutes.delete('/:id', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const account = await prisma.emailAccount.findFirst({
    where: { id: paramId(req), userId: req.user!.id },
  });
  if (!account) throw new ApiError(404, 'Account not found', 'NOT_FOUND');
  await prisma.emailAccount.delete({ where: { id: account.id } });
  ok(res, { ok: true });
}));

async function fetchEmailFromGmail(accessToken: string): Promise<string> {
  const profile = await fetch('https://gmail.googleapis.com/gmail/v1/profile', {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (profile.ok) {
    const data = (await profile.json()) as { emailAddress?: string };
    if (data.emailAddress) return data.emailAddress;
  }
  return 'gmail-user';
}

async function fetchEmailFromOutlook(accessToken: string): Promise<string> {
  const profile = await fetch('https://graph.microsoft.com/v1.0/me', {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (profile.ok) {
    const data = (await profile.json()) as { userPrincipalName?: string; mail?: string };
    return data.mail ?? data.userPrincipalName ?? 'outlook-user';
  }
  return 'outlook-user';
}