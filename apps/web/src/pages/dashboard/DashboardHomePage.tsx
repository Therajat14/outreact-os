import { useEffect, useState } from 'react'
import { RefreshCw, Send, TrendingUp, Users, Mail, Loader2 } from 'lucide-react'
import { Button } from '@repo/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card'
import {
  api,
  paginatedData,
  type Campaign,
  type DashboardStats,
  type EmailRow,
  type Notification,
  type QueueCounts,
} from '../../api/client'
import { CreateCampaignDialog, EmailBadge, EmptyRow, ErrorNote, StatCard, StatusBadge } from './components'

interface Loaded {
  stats: DashboardStats | null
  queue: QueueCounts | null
  campaigns: Campaign[]
  emails: EmailRow[]
  notifications: Notification[]
  error: string | null
}

const initial: Loaded = {
  stats: null,
  queue: null,
  campaigns: [],
  emails: [],
  notifications: [],
  error: null,
}

function DashboardHomePage() {
  const [data, setData] = useState<Loaded>(initial)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.dashboardStats(),
      api.queueSummary(),
      api.recentCampaigns(),
      api.recentEmails(),
      api.notifications(),
    ])
      .then(([stats, queue, campaigns, emails, notifications]) => {
        if (cancelled) return
        setData({
          stats,
          queue: queue.counts,
          campaigns: paginatedData(campaigns),
          emails: paginatedData(emails),
          notifications: paginatedData(notifications),
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setData((d) => ({ ...d, error: err instanceof Error ? err.message : 'Failed to load dashboard' }))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function refresh() {
    setRefreshing(true)
    try {
      const [stats, queue, campaigns, emails, notifications] = await Promise.all([
        api.dashboardStats(),
        api.queueSummary(),
        api.recentCampaigns(),
        api.recentEmails(),
        api.notifications(),
      ])
      setData({
        stats,
        queue: queue.counts,
        campaigns: paginatedData(campaigns),
        emails: paginatedData(emails),
        notifications: paginatedData(notifications),
        error: null,
      })
    } catch (err) {
      setData((d) => ({ ...d, error: err instanceof Error ? err.message : 'Failed to load dashboard' }))
    } finally {
      setRefreshing(false)
    }
  }

  function onCreated() {
    void refresh()
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading your dashboard…
      </div>
    )
  }

  const { stats, queue, campaigns, emails, notifications, error } = data

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">Live view of your outreach pipeline.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setCreateOpen(true)}>New campaign</Button>
        </div>
      </div>

      {error && <ErrorNote message={error} />}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Campaigns" value={stats?.campaigns ?? 0} />
        <StatCard label="Companies" value={stats?.companies ?? 0} />
        <StatCard
          label="Emails sent"
          value={stats?.emailsSent ?? 0}
          accent="text-2xl font-semibold text-key"
        />
        <StatCard label="Pending jobs" value={stats?.pendingJobs ?? 0} />
        <StatCard label="Replies" value={stats?.replies ?? 0} />
        <StatCard label="Open rate" value={`${stats?.openRate ?? 0}%`} />
        <StatCard label="Bounce rate" value={`${stats?.bounceRate ?? 0}%`} />
        <StatCard label="AI cost" value={`$${(stats?.cost ?? 0).toFixed(2)}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent campaigns</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Campaign</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Sent</th>
                  <th className="px-4 py-3 font-medium">Replies</th>
                  <th className="px-4 py-3 font-medium">Open</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.length === 0 && <EmptyRow colSpan={5}>No campaigns yet. Create one to get started.</EmptyRow>}
                {campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{c.emailsSent}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.replies}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.openRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Queue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Queued', value: queue?.queued ?? 0, icon: Mail },
              { label: 'Running', value: queue?.running ?? 0, icon: Send },
              { label: 'Completed', value: queue?.completed ?? 0, icon: TrendingUp },
              { label: 'Failed', value: queue?.failed ?? 0, icon: Users },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between rounded-md border border-border p-3">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <row.icon className="h-4 w-4" />
                  {row.label}
                </span>
                <span className="text-lg font-semibold">{row.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent emails</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Company</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {emails.length === 0 && <EmptyRow colSpan={3}>No emails yet.</EmptyRow>}
                {emails.map((e) => (
                  <tr key={e.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 font-medium">{e.companyName}</td>
                    <td className="max-w-[240px] truncate px-4 py-3 text-muted-foreground">{e.subject}</td>
                    <td className="px-4 py-3"><EmailBadge status={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {notifications.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No notifications.</p>
            )}
            {notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium">{n.title}</p>
                {n.message && <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <CreateCampaignDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={onCreated} />
    </div>
  )
}

export default DashboardHomePage