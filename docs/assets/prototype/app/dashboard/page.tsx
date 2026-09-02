'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Send,
  Building2,
  Mail,
  Clock,
  MessageSquare,
  Eye,
  AlertTriangle,
  DollarSign,
  Activity,
  ArrowRight,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { StatCard } from '@/components/shared/stat-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageHeader } from '@/components/shared/page-header';
import { EmailsAreaChart, CostBarChart } from '@/components/shared/charts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  mockStats,
  mockChartData,
  mockCampaigns,
  mockQueue,
  mockAIActivity,
  mockEmails,
} from '@/lib/mock-data';

const queueStatusConfig: Record<string, { label: string; className: string }> = {
  queued: { label: 'Queued', className: 'text-muted-foreground' },
  processing: { label: 'Processing', className: 'text-warning' },
  sending: { label: 'Sending', className: 'text-primary' },
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your outreach automation performance."
      >
        <Button asChild>
          <Link href="/dashboard/campaigns">
            <Plus className="mr-2 h-4 w-4" />
            New Campaign
          </Link>
        </Button>
      </PageHeader>

      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-r from-primary/5 via-transparent to-transparent p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Welcome back, Alex</h2>
            <p className="text-sm text-muted-foreground">
              Your campaigns sent 312 emails this week — up 12% from last week.
            </p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Badge variant="outline" className="gap-1.5 border-success/20 bg-success/5 text-success">
              <TrendingUp className="h-3 w-3" />
              +12% this week
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Campaigns"
          value={mockStats.campaigns}
          icon={Send}
          trend="up"
          trendValue="2 this week"
        />
        <StatCard
          label="Companies"
          value={mockStats.companies}
          icon={Building2}
          trend="up"
          trendValue="48 new"
        />
        <StatCard
          label="Emails Sent"
          value={mockStats.emailsSent.toLocaleString()}
          icon={Mail}
          trend="up"
          trendValue="12%"
        />
        <StatCard
          label="Pending Jobs"
          value={mockStats.pendingJobs}
          icon={Clock}
          trend="neutral"
          trendValue="in queue"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Replies"
          value={mockStats.replies}
          icon={MessageSquare}
          trend="up"
          trendValue="8%"
        />
        <StatCard
          label="Open Rate"
          value={`${mockStats.openRate}%`}
          icon={Eye}
          trend="up"
          trendValue="3.2%"
        />
        <StatCard
          label="Bounce Rate"
          value={`${mockStats.bounceRate}%`}
          icon={AlertTriangle}
          trend="down"
          trendValue="0.4%"
        />
        <StatCard
          label="AI Cost"
          value={`$${mockStats.cost.toFixed(2)}`}
          icon={DollarSign}
          trend="up"
          trendValue="$12 this week"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Email & Reply Trends</CardTitle>
            <CardDescription>Last 7 days performance</CardDescription>
          </CardHeader>
          <CardContent>
            <EmailsAreaChart data={mockChartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Cost Breakdown</CardTitle>
            <CardDescription>Daily AI spend in USD</CardDescription>
          </CardHeader>
          <CardContent>
            <CostBarChart data={mockChartData} />
          </CardContent>
        </Card>
      </div>

      {/* Live Queue + AI Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Live Queue Status</CardTitle>
                <CardDescription>Real-time processing pipeline</CardDescription>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
                Live
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockQueue.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 rounded-lg border border-border/50 p-3 transition-colors hover:bg-muted/30"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-muted text-xs">
                      {item.company.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {item.company}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {item.recipient}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {item.model}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        queueStatusConfig[item.status]?.className ?? 'text-muted-foreground'
                      }`}
                    >
                      {queueStatusConfig[item.status]?.label ?? item.status}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent AI Activity</CardTitle>
                <CardDescription>Latest AI operations</CardDescription>
              </div>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockAIActivity.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Activity className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.action}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{item.model}</span>
                      <span>{item.tokens} tokens</span>
                      <span>${item.cost.toFixed(3)}</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Campaigns + Recent Emails */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Campaigns</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/campaigns">
                  View all
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {mockCampaigns.slice(0, 4).map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="py-3">
                      <Link
                        href={`/dashboard/campaigns/${c.id}`}
                        className="flex flex-col gap-1"
                      >
                        <span className="text-sm font-medium hover:text-primary transition-colors">
                          {c.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {c.emailsSent} / {c.totalCompanies} sent
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <StatusBadge status={c.status} type="campaign" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Emails</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/email-history">
                  View all
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                {mockEmails.slice(0, 4).map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="py-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium truncate max-w-[180px]">
                          {e.company}
                        </span>
                        <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {e.recipient}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <StatusBadge status={e.status} type="email" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
