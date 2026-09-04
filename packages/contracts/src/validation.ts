// ============================================================
// Shared validation schemas (Zod).
// Mirrors docs/assets/prototype/lib/validation/index.ts
// ============================================================

import { z } from 'zod';

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  remember: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  onboardingCompleted: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

// ------------------------------------------------------------
// Onboarding / profile
// ------------------------------------------------------------

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  jobTitle: z.string().min(2, 'Job title is required'),
  location: z.string().optional(),
  portfolioUrl: z.string().url('Enter a valid URL').optional(),
  githubUrl: z.string().url('Enter a valid URL').optional(),
  linkedinUrl: z.string().url('Enter a valid URL').optional(),
  bio: z.string().max(500, 'Bio must be under 500 characters').optional(),
  skills: z.array(z.object({ name: z.string().min(1), level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']) })).optional(),
});

// ------------------------------------------------------------
// AI Provider
// ------------------------------------------------------------

export const aiProviderSchema = z.object({
  type: z.enum(['gemini', 'openai', 'anthropic', 'groq', 'deepseek', 'openrouter']),
  apiKey: z.string().min(10, 'API key is too short'),
  model: z.string().min(1, 'Select a model'),
  label: z.string().max(50).optional(),
  acknowledged: z.literal(true, {
    errorMap: () => ({ message: 'You must acknowledge that you own this API key' }),
  }),
});

// ------------------------------------------------------------
// Campaign
// ------------------------------------------------------------

export const campaignCreateSchema = z.object({
  name: z.string().min(2, 'Campaign name is required'),
  csvFileId: z.string().optional(),
  profileId: z.string().optional(),
  aiProviderId: z.string().optional(),
  emailAccountId: z.string().optional(),
  dailyLimit: z.number().int().min(1).max(1000),
  emailDelay: z.number().int().min(0).max(3600),
  workingHoursStart: z.string(),
  workingHoursEnd: z.string(),
  timezone: z.string(),
  promptTemplate: z.string().min(10, 'Prompt template is required'),
  tone: z.enum(['professional', 'friendly', 'technical', 'concise']),
  followupEnabled: z.boolean(),
  followupDelayDays: z.number().int().min(1).max(30),
  followupMaxSteps: z.number().int().min(1).max(5),
});

// ------------------------------------------------------------
// Templates
// ------------------------------------------------------------

const TEMPLATE_CATEGORIES = [
  'job_application',
  'internship',
  'recruiter_outreach',
  'startup_outreach',
  'referral_request',
  'networking',
  'custom',
] as const;

export const templateSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  subject: z.string().min(2, 'Subject is required'),
  body: z.string().min(10, 'Body is required'),
  category: z.enum(TEMPLATE_CATEGORIES).optional(),
  tone: z.enum(['professional', 'friendly', 'technical', 'concise']).optional(),
  isDefault: z.boolean().optional(),
});

// ------------------------------------------------------------
// Settings
// ------------------------------------------------------------

export const settingsSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  timezone: z.string().optional(),
  notifications: z
    .object({
      emailReplies: z.boolean(),
      campaignCompleted: z.boolean(),
      weeklyReport: z.boolean(),
      errorAlerts: z.boolean(),
    })
    .optional(),
  appearance: z
    .object({
      theme: z.enum(['dark', 'light', 'system']),
      density: z.enum(['comfortable', 'compact']),
    })
    .optional(),
});

// ------------------------------------------------------------
// CSV column mapping
// ------------------------------------------------------------

export const columnMappingSchema = z.object({
  csvColumn: z.string(),
  targetField: z.enum(['company_name', 'website', 'email', 'recipient_name', 'linkedin', 'industry', 'ignore']),
});

export const emailAccountConnectSchema = z.object({
  type: z.enum(['gmail', 'outlook']),
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  email: z.string().email().optional(),
});

export const emailActionSchema = z.object({
  reason: z.string().optional(),
});

// ------------------------------------------------------------
// Query params
// ------------------------------------------------------------

export const listQuerySchema = z.object({
  search: z.string().optional(),
  status: z.string().optional(),
  campaign: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

// ------------------------------------------------------------
// Type exports
// ------------------------------------------------------------

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type AIProviderInput = z.infer<typeof aiProviderSchema>;
export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
export type TemplateInput = z.infer<typeof templateSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
export type EmailAccountConnectInput = z.infer<typeof emailAccountConnectSchema>;