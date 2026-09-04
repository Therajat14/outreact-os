export interface AuthUser {
  id: string
  name: string
  email: string
  avatarUrl: string | null
  createdAt: string
  onboardingCompleted: boolean
}

export interface ApiEnvelope<T> {
  data: T | null
  error: string | null
  meta?: Record<string, unknown>
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface Campaign {
  id: string
  name: string
  status: string
  totalCompanies: number
  emailsGenerated?: number | null
  emailsSent: number
  replies: number
  openRate: number
  bounceRate: number
  cost: number
  createdAt: string
}

export interface CompanyRow {
  id: string
  name: string
  website: string
  industry: string | null
  researchStatus: string
  emailStatus?: string | null
  recipientName?: string | null
  recipientEmail?: string | null
}

export interface EmailRow {
  id: string
  recipientName: string
  recipientEmail: string
  companyName: string
  subject: string
  status: string
  aiModel: string | null
  tokensUsed: number
  generatedAt: string
  sentAt: string | null
  campaignName?: string | null
  timeline?: { event: string; detail: string; timestamp: string }[]
}

export interface DashboardStats {
  campaigns: number
  companies: number
  emailsSent: number
  pendingJobs: number
  replies: number
  openRate: number
  bounceRate: number
  cost: number
}

export interface QueueCounts {
  queued: number
  running: number
  completed: number
  failed: number
}

export interface Notification {
  id: string
  type: string
  title: string
  message: string | null
  read: boolean
  createdAt: string
}

export interface AiUsageSummary {
  requests: number
  tokens: number
  cost: number
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1'
const TOKEN_KEY = 'outreachos.token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const headers: Record<string, string> = {}
  if (body !== undefined && !(body instanceof FormData)) headers['content-type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers.authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  })

  const envelope = (await res.json().catch(() => null)) as ApiEnvelope<T> | null
  if (!res.ok) {
    const message = envelope?.error ?? `Request failed (${res.status})`
    throw new Error(message)
  }
  if (envelope?.error) throw new Error(envelope.error)
  return (envelope?.data ?? (envelope as unknown as T))
}

function dataOf<T>(value: T | Paginated<T>): T[] {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object' && 'data' in value && Array.isArray((value as Paginated<T>).data)) {
    return (value as Paginated<T>).data
  }
  return []
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),
  register: (input: { name: string; email: string; password: string; confirmPassword: string }) =>
    request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: input,
      auth: false,
    }),
  me: () => request<AuthUser>('/auth/me'),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),

  dashboardStats: () => request<DashboardStats>('/dashboard/stats'),
  recentCampaigns: () => request<Paginated<Campaign>>('/dashboard/recent-campaigns'),
  recentEmails: () => request<Paginated<EmailRow>>('/dashboard/recent-emails'),
  campaigns: () => request<Paginated<Campaign>>('/campaigns'),
  campaign: (id: string) => request<Campaign>(`/campaigns/${id}`),
  campaignCompanies: (id: string) => request<Paginated<CompanyRow>>(`/campaigns/${id}/companies`),
  uploadCsv: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<{ fileId: string; fileName: string; totalRows: number; validRows: number; invalidRows: number; preview: Record<string, string>[] }>('/csv/upload', {
      method: 'POST',
      body: form,
    })
  },
  createCampaign: (input: Record<string, unknown>) =>
    request<Campaign>('/campaigns', { method: 'POST', body: input }),
  emails: (campaignId?: string) =>
    request<Paginated<EmailRow>>(`/emails${campaignId ? `?campaignId=${encodeURIComponent(campaignId)}` : ''}`),
  email: (id: string) => request<EmailRow>(`/emails/${id}`),
  approveEmail: (id: string) => request<EmailRow>(`/emails/${id}/approve`, { method: 'POST' }),
  rejectEmail: (id: string) => request<EmailRow>(`/emails/${id}/reject`, { method: 'POST' }),
  queueSummary: () => request<{ counts: QueueCounts }>('/queue/summary'),
  notifications: () => request<Paginated<Notification>>('/notifications'),
  aiUsageSummary: () => request<AiUsageSummary>('/ai-usage/summary'),
}

export function paginatedData<T>(value: T | Paginated<T>): T[] {
  return dataOf(value)
}