// ============================================================
// Core domain types for OutreachOS
// ============================================================

export type ID = string;

export type ISODate = string;

// ------------------------------------------------------------
// Users & profile
// ------------------------------------------------------------

export interface User {
  id: ID;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: ISODate;
  onboardingCompleted: boolean;
}

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Skill {
  id: ID;
  name: string;
  level: SkillLevel;
}

export interface EducationItem {
  id: ID;
  school: string;
  degree: string;
  field: string;
  startYear: number;
  endYear: number | null;
}

export interface ExperienceItem {
  id: ID;
  company: string;
  title: string;
  startDate: string;
  endDate: string | null;
  description: string;
}

export interface Project {
  id: ID;
  name: string;
  description: string;
  techStack: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  achievements: string;
}

export interface UserProfile {
  id: ID;
  userId: ID;
  fullName: string;
  jobTitle: string;
  location: string;
  portfolioUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  bio: string | null;
  skills: Skill[];
  projects: Project[];
  education: EducationItem[];
  experience: ExperienceItem[];
  resumeUrl: string | null;
  resumeParsed: boolean;
  resumeParsedAt: ISODate | null;
}

// ------------------------------------------------------------
// Campaigns
// ------------------------------------------------------------

export type CampaignStatus =
  | 'draft'
  | 'researching'
  | 'generating'
  | 'ready'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'active'; // 'active' is a legacy alias for 'running'

export type CampaignTone = 'professional' | 'friendly' | 'technical' | 'concise';

export interface Campaign {
  id: ID;
  name: string;
  status: CampaignStatus;
  totalCompanies: number;
  emailsGenerated?: number;
  emailsSent: number;
  replies: number;
  openRate: number;
  bounceRate: number;
  replyRate?: number;
  cost: number; // legacy field, kept for backward compatibility
  createdAt: ISODate;
  updatedAt?: ISODate;
  dailyLimit: number;
  emailDelay: number;
  workingHoursStart?: string;
  workingHoursEnd?: string;
  timezone?: string;
  promptTemplate: string;
  tone?: CampaignTone;
  aiProviderId?: ID | null;
  emailAccountId?: ID | null;
  profileId?: ID | null;
  followupEnabled?: boolean;
  followupDelayDays?: number;
  followupMaxSteps?: number;
}

export interface CampaignCreateInput {
  name: string;
  csvFileId?: ID;
  profileId?: ID;
  aiProviderId?: ID;
  emailAccountId?: ID;
  dailyLimit: number;
  emailDelay: number;
  workingHoursStart: string;
  workingHoursEnd: string;
  timezone: string;
  promptTemplate: string;
  tone: CampaignTone;
  followupEnabled: boolean;
  followupDelayDays: number;
  followupMaxSteps: number;
}

// ------------------------------------------------------------
// Companies & research
// ------------------------------------------------------------

export type ResearchStatus = 'pending' | 'researching' | 'completed' | 'failed';

export interface Company {
  id: ID;
  campaignId: ID;
  name: string;
  website: string;
  industry: string | null;
  recipientName?: string | null;
  recipientEmail?: string;
  linkedinUrl?: string | null;
  researchStatus: ResearchStatus;
  researchResult?: ResearchResult | null;
  lastResearchedAt?: ISODate | null;
  createdAt: ISODate;
  // Legacy fields used by existing pages
  generatedEmail?: string;
  emailStatus?: EmailStatus;
  researchDetails?: string;
}

export interface ResearchResult {
  companyId: ID;
  overview: string;
  mission: string | null;
  products: string[];
  industry: string | null;
  technologies: string[];
  hiringInfo: string | null;
  recentNews: string | null;
  sources: ResearchSource[];
  aiSummary: string;
  researchedAt: ISODate;
}

export interface ResearchSource {
  title: string;
  url: string;
  snippet: string;
}

// ------------------------------------------------------------
// Emails
// ------------------------------------------------------------

export type EmailStatus =
  | 'queued'
  | 'sent'
  | 'failed'
  | 'bounced'
  | 'replied'
  | 'draft'
  | 'approved'
  | 'rejected'
  | 'pending_review'
  | 'pending'; // 'pending' is a legacy alias for 'pending_review'

export interface GeneratedEmail {
  id: ID;
  campaignId: ID;
  companyId: ID;
  recipientName: string;
  recipientEmail: string;
  companyName: string;
  subject: string;
  body: string;
  status: EmailStatus;
  aiProviderId: ID;
  aiModel: string;
  tokensUsed: number;
  generatedAt: ISODate;
  sentAt: ISODate | null;
  approvedAt: ISODate | null;
  approvedBy: ID | null;
  edited: boolean;
}

export interface EmailRecord {
  id: ID;
  recipient: string;
  recipientEmail?: string;
  company: string;
  subject: string;
  body: string;
  status: EmailStatus;
  sentAt: ISODate | null;
  campaignId: ID;
  campaignName?: string;
  aiProviderId?: ID;
  aiModel?: string;
  modelUsed: string; // legacy alias for aiModel
  tokensUsed: number;
  timeline?: EmailTimelineEvent[];
}

export interface EmailTimelineEvent {
  id: ID;
  event: string;
  timestamp: ISODate;
  detail: string | null;
}

// ------------------------------------------------------------
// Templates
// ------------------------------------------------------------

export type TemplateCategory =
  | 'job_application'
  | 'internship'
  | 'recruiter_outreach'
  | 'startup_outreach'
  | 'referral_request'
  | 'networking'
  | 'custom';

export interface EmailTemplate {
  id: ID;
  name: string;
  description?: string;
  category?: TemplateCategory;
  subject: string;
  body: string;
  tone?: CampaignTone;
  usageCount: number;
  isDefault?: boolean;
  createdAt: ISODate;
  updatedAt?: ISODate;
}

// ------------------------------------------------------------
// AI providers
// ------------------------------------------------------------

export type AIProviderType =
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'groq'
  | 'deepseek'
  | 'openrouter';

export type AIProviderStatus = 'connected' | 'disconnected' | 'error' | 'testing';

export interface AIModel {
  id: ID;
  providerType: AIProviderType;
  name: string;
  label: string;
  contextWindow: number;
  inputCostPer1k: number | null;
  outputCostPer1k: number | null;
  isDefault: boolean;
}

export interface AIProvider {
  id: ID;
  type: AIProviderType;
  label: string | null;
  status: AIProviderStatus;
  selectedModel: string | null;
  maskedKey: string;
  lastTestedAt: ISODate | null;
  lastTestResult: 'success' | 'failed' | null;
  lastTestError: string | null;
  createdAt: ISODate;
  availableModels: AIModel[];
}

export interface AIProviderInput {
  type: AIProviderType;
  apiKey: string;
  model: string;
  label?: string;
  acknowledged: boolean;
}

export interface AIUsageRecord {
  id: ID;
  providerId: ID;
  providerType: AIProviderType;
  model: string;
  campaignId: ID | null;
  campaignName: string | null;
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCost: number;
  date: ISODate;
}

export interface AIUsageSummary {
  totalRequests: number;
  totalTokens: number;
  totalEstimatedCost: number;
  byProvider: AIUsageByProvider[];
  byCampaign: AIUsageByCampaign[];
  overTime: AIUsageOverTimePoint[];
}

export interface AIUsageByProvider {
  providerType: AIProviderType;
  providerLabel: string;
  requests: number;
  tokens: number;
  estimatedCost: number;
}

export interface AIUsageByCampaign {
  campaignId: ID;
  campaignName: string;
  requests: number;
  tokens: number;
  estimatedCost: number;
}

export interface AIUsageOverTimePoint {
  date: string;
  requests: number;
  tokens: number;
  cost: number;
}

// ------------------------------------------------------------
// Email accounts / integrations
// ------------------------------------------------------------

export type EmailAccountType = 'gmail' | 'outlook';
export type EmailAccountStatus = 'connected' | 'disconnected' | 'error';

export interface EmailAccount {
  id: ID;
  type: EmailAccountType;
  email: string;
  status: EmailAccountStatus;
  connectedAt: ISODate;
  lastSyncAt: ISODate | null;
}

// ------------------------------------------------------------
// Queue
// ------------------------------------------------------------

export type QueueJobStatus =
  | 'queued'
  | 'researching'
  | 'generating'
  | 'waiting'
  | 'sending'
  | 'completed'
  | 'failed';

export interface QueueJob {
  id: ID;
  campaignId: ID;
  campaignName: string;
  company: string;
  recipient: string;
  currentStep: string;
  status: QueueJobStatus;
  worker: string | null;
  startedAt: ISODate | null;
  retryCount: number;
  lastError: string | null;
}

export interface QueueSummary {
  queued: number;
  researching: number;
  generating: number;
  waiting: number;
  sending: number;
  completed: number;
  failed: number;
}

export interface ActivityFeedItem {
  id: ID;
  type: 'research_started' | 'research_completed' | 'generation_started' | 'email_generated' | 'email_approved' | 'email_queued' | 'email_sent' | 'email_failed' | 'email_replied';
  message: string;
  company: string;
  campaignName: string | null;
  timestamp: ISODate;
}

// ------------------------------------------------------------
// Analytics & dashboard
// ------------------------------------------------------------

export interface DashboardStats {
  // Legacy fields (used by existing pages)
  campaigns: number;
  companies: number;
  emailsSent: number;
  pendingJobs: number;
  replies: number;
  openRate: number;
  bounceRate: number;
  cost: number;
  // Extended fields
  totalCampaigns?: number;
  activeCampaigns?: number;
  companiesProcessed?: number;
  emailsGenerated?: number;
  replyRate?: number;
  aiRequestsToday?: number;
  aiTokensToday?: number;
  estimatedCostToday?: number;
}

export interface ChartDataPoint {
  label: string;
  emails: number;
  replies: number;
  opens: number;
  cost: number;
}

export interface CampaignPerformancePoint {
  name: string;
  sent: number;
  opened: number;
  replied: number;
}

export interface ModelUsagePoint {
  name: string;
  value: number;
  color: string;
}

export interface AnalyticsSummary {
  emailsSent: number;
  replies: number;
  replyRate: number;
  bounceRate: number;
  openRate: number;
  aiRequests: number;
  aiTokens: number;
  estimatedAiCost: number;
  emailsOverTime: ChartDataPoint[];
  repliesOverTime: ChartDataPoint[];
  campaignComparison: CampaignPerformancePoint[];
  providerUsage: ModelUsagePoint[];
  templatePerformance: TemplatePerformancePoint[];
}

export interface TemplatePerformancePoint {
  templateName: string;
  usageCount: number;
  replyRate: number;
}

// ------------------------------------------------------------
// CSV upload
// ------------------------------------------------------------

export interface CsvUploadResult {
  fileId: ID;
  fileName: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicates: number;
  columns: CsvColumn[];
  preview: Record<string, string>[];
  columnMapping: ColumnMapping[];
}

export interface CsvColumn {
  name: string;
  sample: string;
}

export interface ColumnMapping {
  csvColumn: string;
  targetField: 'company_name' | 'website' | 'email' | 'recipient_name' | 'linkedin' | 'ignore';
}

// ------------------------------------------------------------
// Settings
// ------------------------------------------------------------

export interface UserSettings {
  name: string;
  email: string;
  avatar: string; // legacy field
  avatarUrl?: string | null;
  timezone?: string;
  notifications: {
    emailReplies: boolean;
    campaignCompleted: boolean;
    weeklyReport: boolean;
    errorAlerts: boolean;
  };
  appearance?: {
    theme: 'dark' | 'light' | 'system';
    density: 'comfortable' | 'compact';
  };
  aiDefaults?: {
    defaultProviderId: ID | null;
    defaultModel: string | null;
    defaultTone: CampaignTone;
  };
  emailDefaults?: {
    defaultDailyLimit: number;
    defaultDelay: number;
    defaultWorkingHoursStart: string;
    defaultWorkingHoursEnd: string;
  };
  gmailConnected: boolean;
  gmailAddress: string | null;
}

// ------------------------------------------------------------
// API response wrappers
// ------------------------------------------------------------

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  data: T;
  error: string | null;
}

export interface ApiError {
  error: string;
  code: string | null;
  details: Record<string, unknown> | null;
}

// ------------------------------------------------------------
// Legacy aliases for backward compatibility with existing pages
// ------------------------------------------------------------

export type AIModelLegacy = 'gpt-4o' | 'gpt-4o-mini' | 'gemini-pro' | 'gemini-1.5-flash';

export interface AIActivityItem {
  id: ID;
  action: string;
  company: string;
  model: string;
  tokens: number;
  cost: number;
  timestamp: string;
}

export interface QueueItem {
  id: ID;
  company: string;
  recipient: string;
  status: 'queued' | 'processing' | 'sending';
  model: string;
}

export interface ApiKeys {
  openai: string;
  gemini: string;
}
