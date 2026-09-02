'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Send,
  Pause,
  Play,
  Trash2,
  MoreHorizontal,
  Mail,
  MessageSquare,
  Eye,
  DollarSign,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { CsvUpload } from '@/components/shared/csv-upload';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { mockCampaigns } from '@/lib/mock-data';
import type { Campaign } from '@/types';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockCampaigns);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');

  const handlePause = (id: string, currentStatus: Campaign['status']) => {
    if (currentStatus === 'active') {
      setCampaigns((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'paused' } : c))
      );
      toast.success('Campaign paused');
    } else if (currentStatus === 'paused') {
      setCampaigns((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'active' } : c))
      );
      toast.success('Campaign resumed');
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setCampaigns((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
    toast.success('Campaign deleted');
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Please enter a campaign name');
      return;
    }
    setCreating(true);
    await new Promise((r) => setTimeout(r, 800));
    const newCampaign: Campaign = {
      id: `cmp_${Date.now()}`,
      name: name.trim(),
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
    };
    setCampaigns((prev) => [newCampaign, ...prev]);
    setCreating(false);
    setCreateOpen(false);
    setName('');
    toast.success('Campaign created successfully');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaigns"
        description="Create, manage, and monitor your outreach campaigns."
      >
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Campaign
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Emails Sent</TableHead>
                <TableHead className="text-right">Replies</TableHead>
                <TableHead className="text-right">Open Rate</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-muted/50"
                >
                  <TableCell>
                    <Link
                      href={`/dashboard/campaigns/${c.id}`}
                      className="flex flex-col gap-1"
                    >
                      <span className="text-sm font-medium hover:text-primary">
                        {c.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {c.totalCompanies} companies
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={c.status} type="campaign" />
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {c.emailsSent.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {c.replies}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {c.openRate > 0 ? `${c.openRate}%` : '—'}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {c.cost > 0 ? `$${c.cost.toFixed(2)}` : '—'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/campaigns/${c.id}`}>
                            <Send className="mr-2 h-3.5 w-3.5" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        {(c.status === 'active' || c.status === 'paused') && (
                          <DropdownMenuItem
                            onClick={() => handlePause(c.id, c.status)}
                          >
                            {c.status === 'active' ? (
                              <>
                                <Pause className="mr-2 h-3.5 w-3.5" />
                                Pause
                              </>
                            ) : (
                              <>
                                <Play className="mr-2 h-3.5 w-3.5" />
                                Resume
                              </>
                            )}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteId(c.id)}
                        >
                          <Trash2 className="mr-2 h-3.5 w-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Campaign Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
            <DialogDescription>
              Upload a CSV of companies and configure your outreach settings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="campaign-name">Campaign Name</Label>
              <Input
                id="campaign-name"
                placeholder="e.g. SaaS Founders Q4 Outreach"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Upload Company CSV</Label>
              <CsvUpload />
              <p className="text-xs text-muted-foreground">
                CSV should include: company_name, website, email, industry
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="daily-limit">Daily Email Limit</Label>
                <Input
                  id="daily-limit"
                  type="number"
                  defaultValue={50}
                  placeholder="50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-delay">Email Delay (seconds)</Label>
                <Input
                  id="email-delay"
                  type="number"
                  defaultValue={120}
                  placeholder="120"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="prompt-template">Prompt Template</Label>
              <Textarea
                id="prompt-template"
                placeholder="Write a personalized cold email to {{company}} about..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? 'Creating...' : 'Create Campaign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Campaign</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this campaign? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
