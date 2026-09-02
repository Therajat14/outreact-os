# Domain Model

> Extracted from `docs/assets/prototype/types/index.ts`

## Entity Relationship Diagram

```
User ──┬── UserProfile
       │
       ├── AIProvider ──── AIModel (available models)
       │
       ├── EmailAccount
       │
       └── Campaign ──┬── Company ──── ResearchResult
                      │       │
                      │       └── GeneratedEmail
                      │
                      ├── EmailTemplate
                      │
                      └── QueueJob
```

## Core Entities

### User

```typescript
interface User {
  id: ID;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: ISODate;
  onboardingCompleted: boolean;
}
```

### UserProfile

Extended profile data used by AI to write personalized outreach.

```typescript
interface UserProfile {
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
```

### Campaign

The primary unit of work. A campaign targets a list of companies with a shared prompt template, tone, and schedule.

```typescript
type CampaignStatus =
  | 'draft' | 'researching' | 'generating' | 'ready'
  | 'running' | 'paused' | 'completed' | 'failed' | 'active';

type CampaignTone = 'professional' | 'friendly' | 'technical' | 'concise';

interface Campaign {
  id: ID;
  name: string;
  status: CampaignStatus;
  totalCompanies: number;
  emailsGenerated?: number;
  emailsSent: number;
  replies: number;
  openRate: number;
  bounceRate: number;
  cost: number;
  dailyLimit: number;
  emailDelay: number;            // seconds between sends
  workingHoursStart?: string;
  workingHoursEnd?: string;
  timezone?: string;
  promptTemplate: string;        // supports {{company}} variable
  tone?: CampaignTone;
  aiProviderId?: ID | null;
  emailAccountId?: ID | null;
  profileId?: ID | null;
  followupEnabled?: boolean;
  followupDelayDays?: number;
  followupMaxSteps?: number;
}
```

**Campaign Lifecycle:**
```
draft → researching → generating → ready → running → completed
                   ↘            ↘       ↘ paused (resumable)
                    failed       failed   failed
```

### Company

A target company within a campaign.

```typescript
type ResearchStatus = 'pending' | 'researching' | 'completed' | 'failed';

interface Company {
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
  generatedEmail?: string;       // legacy
  emailStatus?: EmailStatus;     // legacy
}
```

### ResearchResult

AI-generated research profile for a company.

```typescript
interface ResearchResult {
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

interface ResearchSource {
  title: string;
  url: string;
  snippet: string;
}
```

### GeneratedEmail

An AI-generated personalized email.

```typescript
type EmailStatus =
  | 'queued' | 'sent' | 'failed' | 'bounced' | 'replied'
  | 'draft' | 'approved' | 'rejected' | 'pending_review' | 'pending';

interface GeneratedEmail {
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
  edited: boolean;
}
```

**Email Lifecycle:**
```
pending_review → approved → queued → sent → replied
                 rejected              ↘ bounced
                                        ↘ failed
```

### EmailTemplate

Reusable prompt templates with variable placeholders.

```typescript
type TemplateCategory =
  | 'job_application' | 'internship' | 'recruiter_outreach'
  | 'startup_outreach' | 'referral_request' | 'networking' | 'custom';

interface EmailTemplate {
  id: ID;
  name: string;
  description?: string;
  category?: TemplateCategory;
  subject: string;          // supports {{variable}} placeholders
  body: string;             // supports {{variable}} placeholders
  tone?: CampaignTone;
  usageCount: number;
  isDefault?: boolean;
}
```

### AIProvider

A connected LLM provider (BYOK).

```typescript
type AIProviderType = 'gemini' | 'openai' | 'anthropic' | 'groq' | 'deepseek' | 'openrouter';
type AIProviderStatus = 'connected' | 'disconnected' | 'error' | 'testing';

interface AIProvider {
  id: ID;
  type: AIProviderType;
  label: string | null;
  status: AIProviderStatus;
  selectedModel: string | null;
  maskedKey: string;          // e.g. "sk-...abc" -- never the raw key
  lastTestedAt: ISODate | null;
  lastTestResult: 'success' | 'failed' | null;
  lastTestError: string | null;
  availableModels: AIModel[];
}
```

**Supported Providers:**

| Provider | Key Prefix | Models |
|----------|-----------|--------|
| OpenAI | `sk-` | GPT-4o, GPT-4o Mini |
| Anthropic | `sk-ant-` | Claude 3.5 Sonnet, Claude 3.5 Haiku |
| Google Gemini | `AIza` | Gemini 1.5 Pro, Gemini 1.5 Flash |
| Groq | `gsk_` | Llama 3.3 70B, Llama 3.1 8B |
| DeepSeek | `sk-` | DeepSeek Chat, DeepSeek Reasoner |
| OpenRouter | `sk-or-` | Auto (cost-optimized, 200+ models) |

### EmailAccount

Connected email sender via OAuth.

```typescript
type EmailAccountType = 'gmail' | 'outlook';
type EmailAccountStatus = 'connected' | 'disconnected' | 'error';

interface EmailAccount {
  id: ID;
  type: EmailAccountType;
  email: string;
  status: EmailAccountStatus;
  connectedAt: ISODate;
  lastSyncAt: ISODate | null;
}
```

### QueueJob

A unit of work in the processing pipeline.

```typescript
type QueueJobStatus =
  | 'queued' | 'researching' | 'generating'
  | 'waiting' | 'sending' | 'completed' | 'failed';

interface QueueJob {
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
```

## Analytics Types

```typescript
interface DashboardStats {
  campaigns: number;
  companies: number;
  emailsSent: number;
  pendingJobs: number;
  replies: number;
  openRate: number;
  bounceRate: number;
  cost: number;
}

interface AnalyticsSummary {
  emailsSent: number;
  replies: number;
  replyRate: number;
  bounceRate: number;
  openRate: number;
  aiRequests: number;
  aiTokens: number;
  estimatedAiCost: number;
  emailsOverTime: ChartDataPoint[];
  campaignComparison: CampaignPerformancePoint[];
  providerUsage: ModelUsagePoint[];
}
```

## API Response Wrappers

```typescript
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

interface ApiResponse<T> {
  data: T;
  error: string | null;
}
```

## CSV Import Schema

```typescript
interface CsvUploadResult {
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

type ColumnMappingTarget =
  | 'company_name' | 'website' | 'email'
  | 'recipient_name' | 'linkedin' | 'ignore';
```
