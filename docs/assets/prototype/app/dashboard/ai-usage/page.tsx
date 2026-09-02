'use client';

import { motion } from 'framer-motion';
import {
  Cpu,
  Gauge,
  DollarSign,
  Zap,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import {
  EmailsAreaChart,
  CostBarChart,
  ModelPieChart,
  SimpleLineChart,
} from '@/components/shared/charts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const usageRecords = [
  { id: 'u1', provider: 'OpenAI', model: 'gpt-4o', campaign: 'SaaS Founders Q4', requests: 89, tokens: 110240, cost: 1.65, date: '2024-10-19' },
  { id: 'u2', provider: 'OpenAI', model: 'gpt-4o-mini', campaign: 'SaaS Founders Q4', requests: 45, tokens: 38250, cost: 0.02, date: '2024-10-19' },
  { id: 'u3', provider: 'Google', model: 'gemini-1.5-pro', campaign: 'Healthcare Tech', requests: 56, tokens: 78400, cost: 0.39, date: '2024-10-18' },
  { id: 'u4', provider: 'Google', model: 'gemini-1.5-flash', campaign: 'Fintech Innovators', requests: 34, tokens: 23800, cost: 0.01, date: '2024-10-18' },
  { id: 'u5', provider: 'OpenAI', model: 'gpt-4o', campaign: 'E-commerce Decision Makers', requests: 45, tokens: 44100, cost: 0.66, date: '2024-10-17' },
  { id: 'u6', provider: 'Google', model: 'gemini-1.5-pro', campaign: 'Healthcare Tech', requests: 12, tokens: 16800, cost: 0.08, date: '2024-10-17' },
  { id: 'u7', provider: 'OpenAI', model: 'gpt-4o-mini', campaign: 'Fintech Innovators', requests: 28, tokens: 19600, cost: 0.01, date: '2024-10-16' },
  { id: 'u8', provider: 'OpenAI', model: 'gpt-4o', campaign: 'SaaS Founders Q4', requests: 67, tokens: 82900, cost: 1.24, date: '2024-10-16' },
];

const requestsOverTime = [
  { label: 'Mon', emails: 45, replies: 0 },
  { label: 'Tue', emails: 78, replies: 0 },
  { label: 'Wed', emails: 52, replies: 0 },
  { label: 'Thu', emails: 91, replies: 0 },
  { label: 'Fri', emails: 67, replies: 0 },
  { label: 'Sat', emails: 34, replies: 0 },
  { label: 'Sun', emails: 28, replies: 0 },
];

const tokensOverTime = [
  { label: 'Mon', tokens: 12400 },
  { label: 'Tue', tokens: 15800 },
  { label: 'Wed', tokens: 14200 },
  { label: 'Thu', tokens: 20100 },
  { label: 'Fri', tokens: 17800 },
  { label: 'Sat', tokens: 9800 },
  { label: 'Sun', tokens: 7600 },
];

const providerUsage = [
  { name: 'OpenAI', value: 62, color: 'hsl(var(--chart-1))' },
  { name: 'Google Gemini', value: 28, color: 'hsl(var(--chart-2))' },
  { name: 'Groq', value: 10, color: 'hsl(var(--chart-3))' },
];

const campaignUsage = [
  { name: 'SaaS Founders Q4', requests: 201, tokens: 241390, cost: 2.91 },
  { name: 'Healthcare Tech', requests: 68, tokens: 95200, cost: 0.47 },
  { name: 'E-commerce', requests: 45, tokens: 44100, cost: 0.66 },
  { name: 'Fintech Innovators', requests: 62, tokens: 43400, cost: 0.02 },
];

export default function AIUsagePage() {
  const totalRequests = usageRecords.reduce((sum, r) => sum + r.requests, 0);
  const totalTokens = usageRecords.reduce((sum, r) => sum + r.tokens, 0);
  const totalCost = usageRecords.reduce((sum, r) => sum + r.cost, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI Usage"
        description="Track AI requests, token consumption, and estimated costs across your campaigns."
      />

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
        <Activity className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          These are usage statistics from OutreachOS. Cost estimates are calculated from
          published provider pricing and may not reflect exact provider billing. Always
          refer to your provider dashboard for authoritative billing information.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Requests"
          value={totalRequests.toLocaleString()}
          icon={Zap}
          trend="up"
          trendValue="12% this week"
        />
        <StatCard
          label="Total Tokens"
          value={`${(totalTokens / 1000).toFixed(0)}K`}
          icon={Gauge}
          trend="up"
          trendValue="8% this week"
        />
        <StatCard
          label="Estimated Cost"
          value={`$${totalCost.toFixed(2)}`}
          icon={DollarSign}
          trend="up"
          trendValue="$4.06 this week"
        />
        <StatCard
          label="Avg Tokens/Request"
          value="1,047"
          icon={Cpu}
          trend="neutral"
          trendValue="stable"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Requests Over Time</CardTitle>
            <CardDescription>AI requests per day (last 7 days)</CardDescription>
          </CardHeader>
          <CardContent>
            <EmailsAreaChart data={requestsOverTime} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Provider Usage</CardTitle>
            <CardDescription>Share of total requests</CardDescription>
          </CardHeader>
          <CardContent>
            <ModelPieChart data={providerUsage} />
            <div className="mt-4 space-y-2">
              {providerUsage.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="text-muted-foreground">{p.name}</span>
                  </div>
                  <span className="font-medium">{p.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Token Usage</CardTitle>
            <CardDescription>Tokens consumed per day</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleLineChart data={tokensOverTime} dataKey="tokens" color="hsl(var(--chart-4))" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Estimated Cost Over Time</CardTitle>
            <CardDescription>Daily AI spend in USD</CardDescription>
          </CardHeader>
          <CardContent>
            <CostBarChart
              data={[
                { label: 'Mon', cost: 0.42 },
                { label: 'Tue', cost: 0.78 },
                { label: 'Wed', cost: 0.55 },
                { label: 'Thu', cost: 0.91 },
                { label: 'Fri', cost: 0.67 },
                { label: 'Sat', cost: 0.34 },
                { label: 'Sun', cost: 0.28 },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      {/* Campaign usage table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Usage by Campaign</CardTitle>
          <CardDescription>Requests, tokens, and estimated cost per campaign</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Campaign</TableHead>
                <TableHead className="text-right">Requests</TableHead>
                <TableHead className="text-right">Tokens</TableHead>
                <TableHead className="text-right">Est. Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaignUsage.map((c, i) => (
                <motion.tr
                  key={c.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-muted/50"
                >
                  <TableCell className="text-sm font-medium">{c.name}</TableCell>
                  <TableCell className="text-right text-sm">{c.requests}</TableCell>
                  <TableCell className="text-right text-sm">{c.tokens.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm font-medium">${c.cost.toFixed(2)}</TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed usage records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Usage Records</CardTitle>
          <CardDescription>Detailed breakdown of each AI request batch</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead className="text-right">Requests</TableHead>
                <TableHead className="text-right">Tokens</TableHead>
                <TableHead className="text-right">Est. Cost</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usageRecords.map((record, i) => (
                <motion.tr
                  key={record.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="border-b transition-colors hover:bg-muted/50"
                >
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">{record.provider}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{record.model}</TableCell>
                  <TableCell className="text-sm">{record.campaign}</TableCell>
                  <TableCell className="text-right text-sm">{record.requests}</TableCell>
                  <TableCell className="text-right text-sm">{record.tokens.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm font-medium">${record.cost.toFixed(2)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(record.date).toLocaleDateString()}
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
