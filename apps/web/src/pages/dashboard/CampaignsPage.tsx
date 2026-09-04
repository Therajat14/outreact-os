import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@repo/ui/button'
import {
  api,
  paginatedData,
  type Campaign,
  type CompanyRow,
} from '../../api/client'
import {
  CreateCampaignDialog,
  EmptyRow,
  ErrorNote,
  StatusBadge,
} from './components'

function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Campaign | null>(null)
  const [companies, setCompanies] = useState<CompanyRow[]>([])
  const [companiesLoading, setCompaniesLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .campaigns()
      .then((res) => {
        if (!cancelled) {
          setCampaigns(paginatedData(res))
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load campaigns')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function reload() {
    try {
      const res = await api.campaigns()
      setCampaigns(paginatedData(res))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load campaigns')
    }
  }

  async function openCampaign(c: Campaign) {
    setSelected(c)
    setCompanies([])
    setCompaniesLoading(true)
    try {
      const res = await api.campaignCompanies(c.id)
      setCompanies(paginatedData(res))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load companies')
    } finally {
      setCompaniesLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading campaigns…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-sm text-muted-foreground">Create and monitor outreach campaigns.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>New campaign</Button>
      </div>

      {error && <ErrorNote message={error} />}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Campaign</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Sent</th>
                <th className="px-4 py-3 font-medium">Replies</th>
                <th className="px-4 py-3 font-medium">Open</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.length === 0 && <EmptyRow colSpan={5}>No campaigns yet.</EmptyRow>}
              {campaigns.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => void openCampaign(c)}
                  className="cursor-pointer border-b border-border/50 bg-card/40 last:border-0 hover:bg-accent"
                >
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{c.emailsSent}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.replies}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.openRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <div className="border-b border-border bg-card px-4 py-3 text-sm font-medium">
            {selected ? `Companies in "${selected.name}"` : 'Select a campaign to view companies'}
          </div>
          {companiesLoading && (
            <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
            </div>
          )}
          {!companiesLoading && selected && companies.length === 0 && <EmptyRow colSpan={1}>No companies.</EmptyRow>}
          {!companiesLoading &&
            companies.map((c) => (
              <div key={c.id} className="flex items-center justify-between border-b border-border/50 px-4 py-2.5 text-sm last:border-0">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.website}</p>
                </div>
                <StatusBadge status={c.researchStatus} />
              </div>
            ))}
        </div>
      </div>

      <CreateCampaignDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false)
          void reload()
        }}
      />
    </div>
  )
}

export default CampaignsPage