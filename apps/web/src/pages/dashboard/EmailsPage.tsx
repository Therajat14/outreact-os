import { useEffect, useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { Button } from '@repo/ui/button'
import { api, paginatedData, type EmailRow } from '../../api/client'
import { EmailBadge, EmptyRow, ErrorNote } from './components'

function EmailsPage() {
  const [emails, setEmails] = useState<EmailRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .emails()
      .then((res) => {
        if (!cancelled) {
          setEmails(paginatedData(res))
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load emails')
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
      const res = await api.emails()
      setEmails(paginatedData(res))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load emails')
    }
  }

  async function act(id: string, action: 'approve' | 'reject') {
    setBusy(id)
    try {
      if (action === 'approve') await api.approveEmail(id)
      else await api.rejectEmail(id)
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed')
    } finally {
      setBusy(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading emails…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Email History</h1>
          <p className="text-sm text-muted-foreground">Review, approve, or reject generated emails.</p>
        </div>
        <Button variant="outline" onClick={() => void reload()}>
          Refresh
        </Button>
      </div>

      {error && <ErrorNote message={error} />}

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-card text-left text-xs uppercase text-muted-foreground">
              <th className="px-4 py-3 font-medium">Recipient</th>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {emails.length === 0 && <EmptyRow colSpan={5}>No emails yet.</EmptyRow>}
            {emails.map((e) => (
              <tr key={e.id} className="border-b border-border/50 bg-card/40 last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{e.recipientName}</p>
                  <p className="text-xs text-muted-foreground">{e.recipientEmail}</p>
                </td>
                <td className="px-4 py-3">{e.companyName}</td>
                <td className="max-w-[260px] truncate px-4 py-3 text-muted-foreground">{e.subject}</td>
                <td className="px-4 py-3"><EmailBadge status={e.status} /></td>
                <td className="px-4 py-3">
                  {(e.status === 'pending_review' || e.status === 'pending') && (
                    <div className="flex gap-2">
                      <Button size="sm" disabled={busy === e.id} onClick={() => void act(e.id, 'approve')}>
                        {busy === e.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy === e.id} onClick={() => void act(e.id, 'reject')}>
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default EmailsPage