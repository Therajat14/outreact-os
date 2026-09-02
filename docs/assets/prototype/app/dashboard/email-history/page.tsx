'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Clock, Cpu, Copy, Mail, RefreshCw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockEmails } from '@/lib/mock-data';
import type { EmailRecord, EmailStatus } from '@/types';

const PAGE_SIZE = 5;

type SortKey = 'recipient' | 'company' | 'subject' | 'modelUsed' | 'status' | 'sentAt';
type SortDir = 'asc' | 'desc';

const filters: Array<{ label: string; value: EmailStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Sent', value: 'sent' },
  { label: 'Replied', value: 'replied' },
  { label: 'Pending', value: 'pending' },
  { label: 'Bounced', value: 'bounced' },
  { label: 'Failed', value: 'failed' },
];

export default function EmailHistoryPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<EmailStatus | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('sentAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<EmailRecord | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return mockEmails.filter((email) => {
      const matchesStatus = status === 'all' || email.status === status;
      const matchesSearch =
        !q ||
        email.recipient.toLowerCase().includes(q) ||
        email.company.toLowerCase().includes(q) ||
        email.subject.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [search, status]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    rows.sort((a, b) => {
      const av = String(a[sortKey] ?? '');
      const bv = String(b[sortKey] ?? '');
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [filtered, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const paginated = sorted.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const copy = (body: string) => {
    void navigator.clipboard.writeText(body);
    toast.success('Email copied');
  };

  const retry = (email: EmailRecord) => {
    setRetrying(email.id);
    window.setTimeout(() => {
      setRetrying(null);
      toast.success(`Retry queued for ${email.company}`);
    }, 700);
  };

  const SortHeader = ({ label, sortKey: key }: { label: string; sortKey: SortKey }) => (
    <button
      onClick={() => toggleSort(key)}
      className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-foreground"
    >
      {label}
      {sortKey === key ? (
        sortDir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      )}
    </button>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Email History" description="Review every message generated and sent by OutreachOS." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Search recipient, company, or subject..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => { setStatus(f.value); setPage(0); }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                status === f.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {paginated.length === 0 ? (
            <EmptyState icon={Mail} title="No emails found" description="Try changing your search or status filter." />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><SortHeader label="Recipient" sortKey="recipient" /></TableHead>
                    <TableHead><SortHeader label="Company" sortKey="company" /></TableHead>
                    <TableHead><SortHeader label="Subject" sortKey="subject" /></TableHead>
                    <TableHead><SortHeader label="Model" sortKey="modelUsed" /></TableHead>
                    <TableHead><SortHeader label="Status" sortKey="status" /></TableHead>
                    <TableHead><SortHeader label="Sent" sortKey="sentAt" /></TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((email) => (
                    <TableRow
                      key={email.id}
                      className="cursor-pointer"
                      onClick={() => setSelected(email)}
                    >
                      <TableCell className="text-sm font-medium">{email.recipient}</TableCell>
                      <TableCell className="text-sm">{email.company}</TableCell>
                      <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                        {email.subject || '—'}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Cpu className="h-3 w-3" />
                          {email.modelUsed}
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge status={email.status} type="email" /></TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {email.sentAt ? new Date(email.sentAt).toLocaleDateString() : '—'}
                      </TableCell>
                      <TableCell>
                        {(email.status === 'failed' || email.status === 'bounced') && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            disabled={retrying === email.id}
                            onClick={(e) => { e.stopPropagation(); retry(email); }}
                          >
                            <RefreshCw className={retrying === email.id ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex items-center justify-between border-t p-4">
                <p className="text-xs text-muted-foreground">
                  Page {currentPage + 1} of {pageCount}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(currentPage + 1)}
                    disabled={currentPage >= pageCount - 1}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.subject || 'Email preview'}</DialogTitle>
                <DialogDescription>{selected.company} · {selected.recipient}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <div className="mt-1"><StatusBadge status={selected.status} type="email" /></div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Model</p>
                    <p className="mt-1 text-sm font-medium">{selected.modelUsed}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Tokens</p>
                    <p className="mt-1 text-sm font-medium">{selected.tokensUsed.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Sent</p>
                    <p className="mt-1 text-sm font-medium">
                      {selected.sentAt ? new Date(selected.sentAt).toLocaleDateString() : 'Not sent'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Email body</h3>
                  {selected.body && (
                    <Button variant="ghost" size="sm" onClick={() => copy(selected.body)}>
                      <Copy className="mr-2 h-3.5 w-3.5" />Copy
                    </Button>
                  )}
                </div>
                <div className="rounded-lg border bg-muted/30 p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {selected.body || 'This email has not been generated yet.'}
                  </pre>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />Generated by OutreachOS AI
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
