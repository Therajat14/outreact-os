import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Loader2, Upload } from 'lucide-react'
import { Badge } from '@repo/ui/badge'
import { Button } from '@repo/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card'
import { api, type Campaign } from '../../api/client'

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  draft: 'outline',
  researching: 'outline',
  generating: 'outline',
  ready: 'secondary',
  running: 'default',
  paused: 'secondary',
  completed: 'default',
  failed: 'destructive',
  active: 'default',
}

const EMAIL_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending_review: 'outline',
  pending: 'outline',
  draft: 'outline',
  queued: 'secondary',
  approved: 'secondary',
  sent: 'default',
  replied: 'default',
  bounced: 'destructive',
  failed: 'destructive',
  rejected: 'destructive',
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={STATUS_VARIANT[status] ?? 'outline'}>{status.replace('_', ' ')}</Badge>
}

export function EmailBadge({ status }: { status: string }) {
  return <Badge variant={EMAIL_VARIANT[status] ?? 'outline'}>{status.replace('_', ' ')}</Badge>
}

export function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string
  value: ReactNode
  hint?: string
  accent?: string
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={accent ? accent : 'text-2xl font-semibold'}>{value}</div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  )
}

function field(label: string, value: ReactNode): ReactNode {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {value}
    </div>
  )
}

const inputCls =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

export function CreateCampaignDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (campaign: Campaign) => void
}) {
  const [name, setName] = useState('')
  const [dailyLimit, setDailyLimit] = useState('50')
  const [emailDelay, setEmailDelay] = useState('120')
  const [promptTemplate, setPromptTemplate] = useState(
    'Hi {{company}}, I noticed your work in this space and would love to connect.',
  )
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  if (!open) return null

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!file) {
      setError('Upload a CSV of target companies first')
      return
    }
    setSubmitting(true)
    try {
      const csv = await api.uploadCsv(file)
      const campaign = await api.createCampaign({
        name,
        csvFileId: csv.fileId,
        dailyLimit: Number(dailyLimit),
        emailDelay: Number(emailDelay),
        workingHoursStart: '00:00',
        workingHoursEnd: '23:59',
        timezone: 'UTC',
        promptTemplate,
        tone: 'professional',
        followupEnabled: false,
        followupDelayDays: 3,
        followupMaxSteps: 1,
      })
      onCreated(campaign)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>New campaign</CardTitle>
          <p className="text-sm text-muted-foreground">
            Upload a CSV with company_name, website, and email columns. OutreachOS will research and draft emails.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {field(
              'Campaign name',
              <input
                className={inputCls}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='e.g. "SaaS founders Q3"'
                required
              />,
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Companies CSV</label>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex h-24 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input text-sm text-muted-foreground hover:bg-accent"
              >
                <Upload className="h-5 w-5" />
                {file ? file.name : 'Click to choose a CSV file'}
              </button>
              <input
                ref={fileInput}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {field(
                'Daily email limit',
                <input
                  type="number"
                  min={1}
                  max={1000}
                  className={inputCls}
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                />,
              )}
              {field(
                'Delay between sends (s)',
                <input
                  type="number"
                  min={0}
                  max={3600}
                  className={inputCls}
                  value={emailDelay}
                  onChange={(e) => setEmailDelay(e.target.value)}
                />,
              )}
            </div>

            {field(
              'Prompt template ({{company}} is replaced)',
              <textarea
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                rows={3}
                value={promptTemplate}
                onChange={(e) => setPromptTemplate(e.target.value)}
              />,
            )}

            {error && <ErrorNote message={error} />}

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !name || !file}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create campaign
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-10 text-center text-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  )
}