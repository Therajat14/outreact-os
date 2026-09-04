import { Router } from 'express';
import { prisma } from '@repo/db';
import { validation } from '@repo/contracts';
import { asyncHandler, ok, validate, requireAuth, type AuthRequest, serializeUser } from '@repo/backend';

export const profileRoutes = Router();

function serializeSettings(settings: Awaited<ReturnType<typeof prisma.userSettings.findUnique>> | null) {
  return {
    timezone: settings?.timezone ?? undefined,
    notifications: settings?.notifications ?? { emailReplies: true, campaignCompleted: true, weeklyReport: true, errorAlerts: true },
    appearance: settings?.appearance ?? { theme: 'dark', density: 'comfortable' },
    aiDefaults: settings?.aiDefaults ?? { defaultProviderId: null, defaultModel: null, defaultTone: 'professional' },
    emailDefaults: settings?.emailDefaults ?? { defaultDailyLimit: 50, defaultDelay: 120, defaultWorkingHoursStart: '09:00', defaultWorkingHoursEnd: '18:00' },
    gmailConnected: settings?.gmailConnected ?? false,
    gmailAddress: settings?.gmailAddress ?? null,
  };
}

profileRoutes.get('/', requireAuth, asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  const settings = await prisma.userSettings.findUnique({ where: { userId } });

  ok(res, {
    user: user ? serializeUser(user) : null,
    profile: profile
      ? {
          id: profile.id,
          fullName: profile.fullName,
          jobTitle: profile.jobTitle,
          location: profile.location,
          portfolioUrl: profile.portfolioUrl,
          githubUrl: profile.githubUrl,
          linkedinUrl: profile.linkedinUrl,
          bio: profile.bio,
          skills: profile.skills ?? [],
          resumeUrl: profile.resumeUrl,
          resumeParsed: profile.resumeParsed,
        }
      : null,
    settings: serializeSettings(settings),
  });
}));

profileRoutes.put('/', requireAuth, validate(validation.profileUpdateSchema), asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const input = req.body;

  const data = {
    fullName: input.fullName,
    jobTitle: input.jobTitle,
    location: input.location ?? '',
    portfolioUrl: input.portfolioUrl ?? null,
    githubUrl: input.githubUrl ?? null,
    linkedinUrl: input.linkedinUrl ?? null,
    bio: input.bio ?? null,
    ...(input.skills ? { skills: input.skills } : {}),
  };

  const profile = await prisma.userProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

  await prisma.user.update({
    where: { id: userId },
    data: { name: input.fullName.split(' ')[0] ?? input.fullName, onboardingCompleted: true },
  });

  ok(res, { profile });
}));

profileRoutes.put('/settings', requireAuth, validate(validation.settingsSchema), asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const input = req.body;

  const existing = await prisma.userSettings.findUnique({ where: { userId } });
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    create: {
      userId,
      timezone: input.timezone ?? 'UTC',
      notifications: input.notifications ?? undefined,
      appearance: input.appearance ?? undefined,
    },
    update: {
      ...(input.timezone ? { timezone: input.timezone } : {}),
      ...(input.notifications ? { notifications: input.notifications } : {}),
      ...(input.appearance ? { appearance: input.appearance } : {}),
    },
  });

  void existing;
  ok(res, { settings: serializeSettings(settings) });
}));

profileRoutes.post('/onboarding', requireAuth, validate(validation.profileUpdateSchema), asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const input = req.body;

  const data = {
    fullName: input.fullName,
    jobTitle: input.jobTitle,
    location: input.location ?? '',
    portfolioUrl: input.portfolioUrl ?? null,
    githubUrl: input.githubUrl ?? null,
    linkedinUrl: input.linkedinUrl ?? null,
    bio: input.bio ?? null,
  };

  await prisma.userProfile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  await prisma.user.update({ where: { id: userId }, data: { onboardingCompleted: true } });

  ok(res, { ok: true });
}));