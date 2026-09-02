'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, ExternalLink, Mail, Search, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockCampaigns, mockCompanies } from '@/lib/mock-data';
import type { Company } from '@/types';

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Company | null>(null);
  const companies = useMemo(() => mockCompanies.filter((company) => [company.name, company.website, company.industry].some((value) => (value ?? '').toLowerCase().includes(search.toLowerCase()))), [search]);
  const campaignName = (id: string) => mockCampaigns.find((campaign) => campaign.id === id)?.name ?? 'Unknown campaign';

  const copyEmail = (body: string) => {
    void navigator.clipboard.writeText(body);
    toast.success('Email copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Companies" description="Research status and personalized outreach for every target company." />
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies, websites, or industries..." className="pl-9" />
      </div>
      <Card>
        <CardContent className="p-0">
          {companies.length === 0 ? <EmptyState icon={Building2} title="No companies found" description="Try a different search term." /> : (
            <Table>
              <TableHeader><TableRow><TableHead>Company</TableHead><TableHead>Industry</TableHead><TableHead>Campaign</TableHead><TableHead>Research</TableHead><TableHead>Email</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>{companies.map((company, index) => <motion.tr key={company.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className="cursor-pointer border-b hover:bg-muted/50" onClick={() => setSelected(company)}>
                <TableCell><div className="flex items-center gap-3"><Avatar className="h-8 w-8"><AvatarFallback className="bg-muted text-xs">{company.name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><div><p className="text-sm font-medium">{company.name}</p><p className="text-xs text-muted-foreground">{company.website}</p></div></div></TableCell>
                <TableCell className="text-sm">{company.industry}</TableCell><TableCell className="max-w-[180px] truncate text-sm text-muted-foreground">{campaignName(company.campaignId)}</TableCell><TableCell><StatusBadge status={company.researchStatus} type="research" /></TableCell><TableCell><StatusBadge status={company.emailStatus} type="email" /></TableCell><TableCell><ExternalLink className="h-4 w-4 text-muted-foreground" /></TableCell>
              </motion.tr>)}</TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">{selected && <><DialogHeader><DialogTitle>{selected.name}</DialogTitle><DialogDescription>{selected.industry} · {selected.website}</DialogDescription></DialogHeader><div className="space-y-5"><div className="flex gap-2"><StatusBadge status={selected.researchStatus} type="research" /><StatusBadge status={selected.emailStatus} type="email" /></div><section className="space-y-2"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">Research details</h3></div><div className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">{selected.researchDetails || 'Research is still in progress.'}</div></section><section className="space-y-2"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">Generated email</h3></div>{selected.generatedEmail && <Button variant="ghost" size="sm" onClick={() => copyEmail(selected.generatedEmail!)}>Copy</Button>}</div><div className="rounded-lg border bg-muted/30 p-4"><pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{selected.generatedEmail || 'The email will appear after research is complete.'}</pre></div></section><Button variant="outline" size="sm" asChild><a href={`https://${selected.website}`} target="_blank" rel="noreferrer">Open website <ExternalLink className="ml-2 h-3.5 w-3.5" /></a></Button></div></>}</DialogContent>
      </Dialog>
    </div>
  );
}
