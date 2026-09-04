import { Router } from 'express';
import { hash, compare } from 'bcryptjs';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import { ApiError, asyncHandler, ok, validate, requireAuth, signSessionToken, revokeToken, hashToken, JWT_TTL_SECONDS, userToAuthUser, type AuthRequest } from '@repo/backend';

export const authRoutes = Router();

authRoutes.post('/register', validate(validation.registerSchema), asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match', 'VALIDATION_ERROR');
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
  }

  const passwordHash = await hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      name,
      settings: {
        create: {
          timezone: 'UTC',
          notifications: { emailReplies: true, campaignCompleted: true, weeklyReport: true, errorAlerts: true },
          appearance: { theme: 'dark', density: 'comfortable' },
          aiDefaults: { defaultProviderId: null, defaultModel: null, defaultTone: 'professional' },
          emailDefaults: { defaultDailyLimit: 50, defaultDelay: 120, defaultWorkingHoursStart: '09:00', defaultWorkingHoursEnd: '18:00' },
        },
      },
    },
  });

  const token = await signSessionToken(user.id, user.email, false);
  ok(res, { token, user: userToAuthUser(user) }, 201);
}));

authRoutes.post('/login', validate(validation.loginSchema), asyncHandler(async (req, res) => {
  const { email, password, remember } = req.body;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  const valid = await compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  const token = await signSessionToken(user.id, user.email, remember ?? false);
  ok(res, { token, user: userToAuthUser(user) });
}));

authRoutes.post('/logout', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  if (req.auth) {
    await revokeToken(req.auth.jti, JWT_TTL_SECONDS);
  }
  ok(res, { ok: true });
}));

authRoutes.get('/me', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  ok(res, userToAuthUser(req.user!));
}));

authRoutes.post('/forgot-password', validate(validation.forgotPasswordSchema), asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    // Always respond ok to avoid user enumeration
    ok(res, { ok: true });
    return;
  }

  const raw = crypto.randomUUID().replaceAll('-', '');
  const expiresAt = new Date(Date.now() + 3600_000);
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(raw),
      expiresAt,
    },
  });

  // Dev/self-hosted: mail the reset link through the configured channel.
  // A production deployment should wire this to a transactional email provider.
  const resetLink = `${process.env.APP_URL ?? 'http://localhost:3000'}/reset-password?token=${raw}`;
  (await import('@repo/backend')).logger.info({ userId: user.id, resetLink }, 'password reset requested');

  ok(res, { ok: true });
}));

authRoutes.post('/reset-password', validate(validation.resetPasswordSchema), asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match', 'VALIDATION_ERROR');
  }

  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findFirst({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new ApiError(400, 'Reset token is invalid or expired', 'INVALID_RESET_TOKEN');
  }

  const passwordHash = await hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);

  ok(res, { ok: true });
}));

authRoutes.post('/change-password', requireAuth, validate(validation.changePasswordSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user || !(await compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect', 'INVALID_CREDENTIALS');
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hash(newPassword, 12) } });
  if (req.auth) await revokeToken(req.auth.jti, JWT_TTL_SECONDS);
  ok(res, { ok: true });
}));