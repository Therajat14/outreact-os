import type {
  Campaign,
  Company,
  EmailRecord,
  EmailTemplate,
  DashboardStats,
  ChartDataPoint,
  CampaignPerformancePoint,
  ModelUsagePoint,
  QueueItem,
  AIActivityItem,
  UserSettings,
  AIProvider,
  AIUsageRecord,
  AIUsageSummary,
  EmailAccount,
  QueueJob,
  QueueSummary,
  ActivityFeedItem,
  AnalyticsSummary,
  CsvUploadResult,
} from '@/types';
import {
  mockStats,
  mockChartData,
  mockCampaigns,
  mockCompanies,
  mockEmails,
  mockTemplates,
  mockCampaignPerformance,
  mockModelUsage,
  mockQueue,
  mockAIActivity,
  mockUserSettings,
} from '@/lib/mock-data';

// ------------------------------------------------------------
// Simulated latency helper
// ------------------------------------------------------------

function delay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// ------------------------------------------------------------
// Campaign API
// ------------------------------------------------------------

export const campaignApi = {
  list: (): Promise<Campaign[]> => delay(mockCampaigns),
  get: (id: string): Promise<Campaign | null> =>
    delay(mockCampaigns.find((c) => c.id === id) ?? null),
  create: (input: { name: string }): Promise<Campaign> =>
    delay({
      id: `cmp_${Date.now()}`,
      name: input.name,
      status: 'draft',
      totalCompanies: 0,
      emailsSent: 0,
      replies: 0,
      openRate: 0,
      bounceRate: 0,
      cost: 0,
      createdAt: new Date().toISOString(),
      dailyLimit: 50,
      emailDelay: 120,
      promptTemplate: '',
    }),
  delete: (id: string): Promise<{ id: string }> => delay({ id }),
  pause: (id: string): Promise<{ id: string; status: 'paused' }> =>
    delay({ id, status: 'paused' }),
  resume: (id: string): Promise<{ id: string; status: 'active' }> =>
    delay({ id, status: 'active' }),
  duplicate: (id: string): Promise<Campaign> => {
    const source = mockCampaigns.find((c) => c.id === id) ?? mockCampaigns[0];
    return delay({
      ...source,
      id: `cmp_${Date.now()}`,
      name: `${source.name} (copy)`,
      status: 'draft',
      createdAt: new Date().toISOString(),
    });
  },
};

// ------------------------------------------------------------
// Company API
// ------------------------------------------------------------

export const companyApi = {
  list: (): Promise<Company[]> => delay(mockCompanies),
  listByCampaign: (campaignId: string): Promise<Company[]> =>
    delay(mockCompanies.filter((c) => c.campaignId === campaignId)),
  get: (id: string): Promise<Company | null> =>
    delay(mockCompanies.find((c) => c.id === id) ?? null),
};

// ------------------------------------------------------------
// Email API
// ------------------------------------------------------------

export const emailApi = {
  list: (): Promise<EmailRecord[]> => delay(mockEmails),
  listByCampaign: (campaignId: string): Promise<EmailRecord[]> =>
    delay(mockEmails.filter((e) => e.campaignId === campaignId)),
  get: (id: string): Promise<EmailRecord | null> =>
    delay(mockEmails.find((e) => e.id === id) ?? null),
  approve: (id: string): Promise<{ id: string; status: 'approved' }> =>
    delay({ id, status: 'approved' }),
  reject: (id: string): Promise<{ id: string; status: 'rejected' }> =>
    delay({ id, status: 'rejected' }),
  regenerate: (id: string): Promise<{ id: string; status: 'pending_review' }> =>
    delay({ id, status: 'pending_review' }),
};

// ------------------------------------------------------------
// Template API
// ------------------------------------------------------------

export const templateApi = {
  list: (): Promise<EmailTemplate[]> => delay(mockTemplates),
  create: (input: { name: string; subject: string; body: string }): Promise<EmailTemplate> =>
    delay({
      id: `tpl_${Date.now()}`,
      name: input.name,
      subject: input.subject,
      body: input.body,
      createdAt: new Date().toISOString(),
      usageCount: 0,
    }),
  update: (
    id: string,
    input: { name: string; subject: string; body: string }
  ): Promise<EmailTemplate> =>
    delay({
      ...(mockTemplates.find((t) => t.id === id) ?? mockTemplates[0]),
      ...input,
      id,
    }),
  delete: (id: string): Promise<{ id: string }> => delay({ id }),
};

// ------------------------------------------------------------
// AI Provider API
// ------------------------------------------------------------

export const aiProviderApi = {
  list: (): Promise<AIProvider[]> => delay([]),
  connect: (input: {
    type: AIProvider['type'];
    apiKey: string;
    model: string;
    label?: string;
  }): Promise<AIProvider> =>
    delay({
      id: `aip_${Date.now()}`,
      type: input.type,
      label: input.label ?? null,
      status: 'connected',
      selectedModel: input.model,
      maskedKey: '••••••••••••••••',
      lastTestedAt: new Date().toISOString(),
      lastTestResult: 'success',
      lastTestError: null,
      createdAt: new Date().toISOString(),
      availableModels: [],
    }),
  test: (id: string): Promise<{ id: string; result: 'success' | 'failed'; error: string | null }> =>
    delay({ id, result: 'success', error: null }),
  remove: (id: string): Promise<{ id: string }> => delay({ id }),
};

// ------------------------------------------------------------
// AI Usage API
// ------------------------------------------------------------

export const aiUsageApi = {
  records: (): Promise<AIUsageRecord[]> => delay([]),
  summary: (): Promise<AIUsageSummary> =>
    delay({
      totalRequests: 0,
      totalTokens: 0,
      totalEstimatedCost: 0,
      byProvider: [],
      byCampaign: [],
      overTime: [],
    }),
};

// ------------------------------------------------------------
// Email Account API
// ------------------------------------------------------------

export const emailAccountApi = {
  list: (): Promise<EmailAccount[]> => delay([]),
  connect: (type: EmailAccount['type']): Promise<EmailAccount> =>
    delay({
      id: `ea_${Date.now()}`,
      type,
      email: 'user@example.com',
      status: 'connected',
      connectedAt: new Date().toISOString(),
      lastSyncAt: null,
    }),
  disconnect: (id: string): Promise<{ id: string }> => delay({ id }),
};

// ------------------------------------------------------------
// Queue API
// ------------------------------------------------------------

export const queueApi = {
  jobs: (): Promise<QueueJob[]> => delay([]),
  summary: (): Promise<QueueSummary> =>
    delay({
      queued: 0,
      researching: 0,
      generating: 0,
      waiting: 0,
      sending: 0,
      completed: 0,
      failed: 0,
    }),
  activity: (): Promise<ActivityFeedItem[]> => delay([]),
};

// ------------------------------------------------------------
// Analytics API
// ------------------------------------------------------------

export const analyticsApi = {
  summary: (): Promise<AnalyticsSummary> =>
    delay({
      emailsSent: mockStats.emailsSent,
      replies: mockStats.replies,
      replyRate: 14.5,
      bounceRate: mockStats.bounceRate,
      openRate: mockStats.openRate,
      aiRequests: 1240,
      aiTokens: 890000,
      estimatedAiCost: mockStats.cost,
      emailsOverTime: mockChartData,
      repliesOverTime: mockChartData,
      campaignComparison: mockCampaignPerformance,
      providerUsage: mockModelUsage,
      templatePerformance: [],
    }),
};

// ------------------------------------------------------------
// Dashboard API
// ------------------------------------------------------------

export const dashboardApi = {
  stats: (): Promise<DashboardStats> => delay(mockStats),
  chartData: (): Promise<ChartDataPoint[]> => delay(mockChartData),
  recentCampaigns: (): Promise<Campaign[]> => delay(mockCampaigns.slice(0, 4)),
  recentEmails: (): Promise<EmailRecord[]> => delay(mockEmails.slice(0, 4)),
  queue: (): Promise<QueueItem[]> => delay(mockQueue),
  aiActivity: (): Promise<AIActivityItem[]> => delay(mockAIActivity),
};

// ------------------------------------------------------------
// Profile / Settings API
// ------------------------------------------------------------

export const profileApi = {
  settings: (): Promise<UserSettings> => delay(mockUserSettings),
  updateSettings: (input: Partial<UserSettings>): Promise<UserSettings> =>
    delay({ ...mockUserSettings, ...input }),
};

// ------------------------------------------------------------
// CSV API
// ------------------------------------------------------------

export const csvApi = {
  upload: (file: File): Promise<CsvUploadResult> =>
    delay({
      fileId: `csv_${Date.now()}`,
      fileName: file.name,
      totalRows: 200,
      validRows: 187,
      invalidRows: 13,
      duplicates: 4,
      columns: [
        { name: 'Company Name', sample: 'Stripe' },
        { name: 'Website', sample: 'stripe.com' },
        { name: 'Email', sample: 'sarah@stripe.com' },
        { name: 'Recipient', sample: 'Sarah Chen' },
      ],
      preview: [],
      columnMapping: [
        { csvColumn: 'Company Name', targetField: 'company_name' },
        { csvColumn: 'Website', targetField: 'website' },
        { csvColumn: 'Email', targetField: 'email' },
        { csvColumn: 'Recipient', targetField: 'recipient_name' },
      ],
    }),
};
