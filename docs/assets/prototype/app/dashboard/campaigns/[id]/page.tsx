'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  Send,
  Pause,
  Play,
  Mail,
  MessageSquare,
  Eye,
  AlertTriangle,
  DollarSign,
  Building2,
  Clock,
  FileText,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { StatCard } from '@/components/shared/stat-card';
import { CampaignBarChart } from '@/components/shared/charts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { mockCampaigns, mockCompanies, mockCampaignPerformance } from '@/lib/mock-data';
import { mockEmails } from '@/lib/mock-data';

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === id) || mockCampaigns[0];
  const campaignCompanies = mockCompanies.filter(
    (c) => c.campaignId === campaign.id
  );
  const campaignEmails = mockEmails.filter(
    (e) => e.campaignId === campaign.id
  );
  const [status, setStatus] = useState(campaign.status);

  const handleToggleStatus = () => {
    if (status === 'active') {
      setStatus('paused');
      toast.success('Campaign paused');
    } else if (status === 'paused') {
      setStatus('active');
      toast.success('Campaign resumed');
    } else {
      toast.info('This campaign cannot be toggled');
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/dashboard/campaigns" className="hover:text-foreground">
          Campaigns
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{campaign.name}</span>
      </nav>

      <PageHeader title={campaign.name} description={`Campaign ID: ${campaign.id}`}>
        {(status === 'active' || status === 'paused') && (
          <Button
            variant={status === 'active' ? 'outline' : 'default'}
            onClick={handleToggleStatus}
          >
            {status === 'active' ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Resume
              </>
            )}
          </Button>
        )}
      </PageHeader>

      <div className="flex items-center gap-3">
        <StatusBadge status={status} type="campaign" />
        <span className="text-sm text-muted-foreground">
          Created {new Date(campaign.createdAt).toLocaleDateString()}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Emails Sent" value={campaign.emailsSent} icon={Mail} />
        <StatCard
          label="Replies"
          value={campaign.replies}
          icon={MessageSquare}
        />
        <StatCard
          label="Open Rate"
          value={`${campaign.openRate}%`}
          icon={Eye}
        />
        <StatCard
          label="Bounce Rate"
          value={`${campaign.bounceRate}%`}
          icon={AlertTriangle}
        />
      </div>

      {/* Settings + Prompt */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Total Companies</span>
              </div>
              <span className="text-sm font-medium">
                {campaign.totalCompanies}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Email Delay</span>
              </div>
              <span className="text-sm font-medium">
                {campaign.emailDelay}s
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Send className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Daily Limit</span>
              </div>
              <span className="text-sm font-medium">
                {campaign.dailyLimit}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Total Cost</span>
              </div>
              <span className="text-sm font-medium">
                ${campaign.cost.toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Prompt Template</CardTitle>
                <CardDescription>
                  The AI instruction used to generate emails
                </CardDescription>
              </div>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {campaign.promptTemplate}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Campaign Performance</CardTitle>
          <CardDescription>
            Sent vs opened vs replied across all campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CampaignBarChart data={mockCampaignPerformance} />
          <div className="mt-4 flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-sm bg-chart-1" />
              <span className="text-muted-foreground">Sent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-sm bg-chart-2" />
              <span className="text-muted-foreground">Opened</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-sm bg-chart-3" />
              <span className="text-muted-foreground">Replied</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Companies in campaign */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Companies in Campaign</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/companies">View all companies</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Research</TableHead>
                <TableHead>Email Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaignCompanies.length > 0 ? (
                campaignCompanies.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">{c.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {c.website}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{c.industry}</TableCell>
                    <TableCell>
                      <StatusBadge status={c.researchStatus} type="research" />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.emailStatus} type="email" />
                    </TableCell>
                  </motion.tr>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-8">
                    No companies in this campaign yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent emails */}
      {campaignEmails.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Emails</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/email-history">View all emails</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaignEmails.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="text-sm">{e.recipient}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {e.subject}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {e.modelUsed}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={e.status} type="email" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
