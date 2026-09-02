import { z } from 'zod';

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ------------------------------------------------------------
// Onboarding
// ------------------------------------------------------------

export const onboardingProfileSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  jobTitle: z.string().min(2, 'Job title is required'),
  location: z.string().optional(),
  portfolioUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  githubUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  linkedinUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  bio: z.string().max(500, 'Bio must be under 500 characters').optional(),
});

export const onboardingSkillSchema = z.object({
  skills: z
    .array(z.object({ name: z.string(), level: z.string() }))
    .min(1, 'Add at least one skill'),
});

export const onboardingProjectSchema = z.object({
  projects: z.array(
    z.object({
      name: z.string().min(2, 'Project name is required'),
      description: z.string().min(10, 'Add a brief description'),
      techStack: z.array(z.string()),
      githubUrl: z.string().url().optional().or(z.literal('')),
      liveUrl: z.string().url().optional().or(z.literal('')),
      achievements: z.string().optional(),
    })
  ),
});

// ------------------------------------------------------------
// AI Provider
// ------------------------------------------------------------

export const aiProviderSchema = z.object({
  type: z.enum(['gemini', 'openai', 'anthropic', 'groq', 'deepseek', 'openrouter']),
  apiKey: z.string().min(10, 'API key is too short'),
  model: z.string().min(1, 'Select a model'),
  label: z.string().max(50).optional(),
  acknowledged: z.boolean().refine((v) => v === true, {
    message: 'You must acknowledge that you own this API key',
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

export const templateSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  subject: z.string().min(2, 'Subject is required'),
  body: z.string().min(10, 'Body is required'),
  category: z.enum([
    'job_application',
    'internship',
    'recruiter_outreach',
    'startup_outreach',
    'referral_request',
    'networking',
    'custom',
  ]).optional(),
  tone: z.enum(['professional', 'friendly', 'technical', 'concise']).optional(),
});

// ------------------------------------------------------------
// Settings
// ------------------------------------------------------------

export const settingsSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  timezone: z.string(),
  notifications: z.object({
    emailReplies: z.boolean(),
    campaignCompleted: z.boolean(),
    weeklyReport: z.boolean(),
    errorAlerts: z.boolean(),
  }),
});

// ------------------------------------------------------------
// CSV column mapping
// ------------------------------------------------------------

export const columnMappingSchema = z.object({
  csvColumn: z.string(),
  targetField: z.enum(['company_name', 'website', 'email', 'recipient_name', 'linkedin', 'ignore']),
});

// ------------------------------------------------------------
// Type exports
// ------------------------------------------------------------

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type OnboardingProfileInput = z.infer<typeof onboardingProfileSchema>;
export type AIProviderInput = z.infer<typeof aiProviderSchema>;
export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
export type TemplateInput = z.infer<typeof templateSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
