'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Terminal,
  Search,
  Copy,
  Trash2,
  Download,
  Filter,
  ChevronRight,
  AlertCircle,
  Info,
  CheckCircle2,
  XCircle,
  Code2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'success';
type LogCategory = 'research' | 'ai_generation' | 'email_send' | 'queue' | 'auth' | 'api';

interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  detail: string | null;
  campaignId: string | null;
  company: string | null;
}

const initialLogs: LogEntry[] = [
  { id: 'l1', timestamp: '2024-10-19T14:32:01Z', level: 'info', category: 'research', message: 'Research started for Notion', detail: 'Fetching website notion.so and careers page', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l2', timestamp: '2024-10-19T14:32:05Z', level: 'success', category: 'research', message: 'Research completed for Notion', detail: 'Found 3 sources, 5 technologies, 2 recent news items', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l3', timestamp: '2024-10-19T14:32:06Z', level: 'info', category: 'ai_generation', message: 'AI generation started for Notion', detail: 'Provider: openai, Model: gpt-4o, Estimated tokens: ~1200', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l4', timestamp: '2024-10-19T14:32:09Z', level: 'success', category: 'ai_generation', message: 'Email generated for Notion', detail: 'Tokens used: 1240, Cost: $0.012', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l5', timestamp: '2024-10-19T14:32:10Z', level: 'info', category: 'queue', message: 'Job queued for Notion', detail: 'Email approved by user, added to sending queue', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l6', timestamp: '2024-10-19T14:35:00Z', level: 'info', category: 'email_send', message: 'Email sent to contact@notion.so', detail: 'Message ID: msg_001, SMTP response: 250 OK', campaignId: 'cmp_1', company: 'Notion' },
  { id: 'l7', timestamp: '2024-10-19T14:30:00Z', level: 'warn', category: 'email_send', message: 'Email bounced for Resend', detail: 'SMTP response: 550 5.1.1 User does not exist', campaignId: 'cmp_2', company: 'Resend' },
  { id: 'l8', timestamp: '2024-10-19T14:28:00Z', level: 'error', category: 'research', message: 'Research failed for GitHub', detail: 'HTTP 403: Website is blocking automated requests. Retry scheduled in 60s.', campaignId: 'cmp_3', company: 'GitHub' },
  { id: 'l9', timestamp: '2024-10-19T14:25:00Z', level: 'debug', category: 'queue', message: 'Worker picked up job q_4', detail: 'Worker: email-worker-2, Job: Figma send', campaignId: null, company: 'Figma' },
  { id: 'l10', timestamp: '2024-10-19T14:20:00Z', level: 'info', category: 'ai_generation', message: 'AI generation started for Slack', detail: 'Provider: google, Model: gemini-pro, Estimated tokens: ~900', campaignId: 'cmp_1', company: 'Slack' },
  { id: 'l11', timestamp: '2024-10-19T14:20:04Z', level: 'success', category: 'ai_generation', message: 'Email generated for Slack', detail: 'Tokens used: 980, Cost: $0.004', campaignId: 'cmp_1', company: 'Slack' },
  { id: 'l12', timestamp: '2024-10-19T14:15:00Z', level: 'info', category: 'auth', message: 'OAuth token refreshed for Gmail', detail: 'Token expires in 55 minutes. Auto-refresh scheduled.', campaignId: null, company: null },
  { id: 'l13', timestamp: '2024-10-19T14:10:00Z', level: 'debug', category: 'api', message: 'GET /api/campaigns/cmp_1/companies', detail: 'Response: 200 OK, 124ms, 8 records', campaignId: 'cmp_1', company: null },
  { id: 'l14', timestamp: '2024-10-19T14:05:00Z', level: 'error', category: 'ai_generation', message: 'AI generation failed for Clerk', detail: 'Provider: openai, Error: rate_limit_exceeded. Retry in 20s.', campaignId: 'cmp_4', company: 'Clerk' },
  { id: 'l15', timestamp: '2024-10-19T14:00:00Z', level: 'success', category: 'email_send', message: 'Email sent to ant@supabase.com', detail: 'Message ID: msg_002, SMTP response: 250 OK', campaignId: 'cmp_4', company: 'Supabase' },
];

const levelConfig: Record<LogLevel, { icon: typeof Info; color: string; bg: string; label: string }> = {
  debug: { icon: Code2, color: 'text-muted-foreground', bg: 'bg-muted', label: 'DEBUG' },
  info: { icon: Info, color: 'text-primary', bg: 'bg-primary/10', label: 'INFO' },
  warn: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10', label: 'WARN' },
  error: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'ERROR' },
  success: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', label: 'SUCCESS' },
};

const categoryLabels: Record<LogCategory, string> = {
  research: 'Research',
  ai_generation: 'AI Generation',
  email_send: 'Email Send',
  queue: 'Queue',
  auth: 'Auth',
  api: 'API',
};

export default function DeveloperLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<LogLevel | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<LogCategory | 'all'>('all');
  const [tab, setTab] = useState<'all' | 'errors'>('all');

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (tab === 'errors' && log.level !== 'error') return false;
      if (levelFilter !== 'all' && log.level !== levelFilter) return false;
      if (categoryFilter !== 'all' && log.category !== categoryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          log.message.toLowerCase().includes(q) ||
          (log.detail?.toLowerCase().includes(q) ?? false) ||
          (log.company?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [logs, search, levelFilter, categoryFilter, tab]);

  const handleCopy = (entry: LogEntry) => {
    const text = `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.category}] ${entry.message}${entry.detail ? '\n  ' + entry.detail : ''}`;
    void navigator.clipboard.writeText(text);
    toast.success('Log entry copied');
  };

  const handleClear = () => {
    setLogs([]);
    toast.success('Logs cleared');
  };

  const handleDownload = () => {
    const text = filtered
      .map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] [${l.category}] ${l.message}${l.detail ? '\n  ' + l.detail : ''}`)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `outreachos-logs-${new Date().toISOString().slice(0, 10)}.log`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Logs downloaded');
  };

  const errorCount = logs.filter((l) => l.level === 'error').length;
  const warnCount = logs.filter((l) => l.level === 'warn').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Logs"
        description="System-level logs for research, AI generation, email sending, and queue operations."
      >
        <Button variant="outline" size="sm" onClick={handleDownload} disabled={filtered.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
        <Button variant="ghost" size="sm" className="text-destructive" onClick={handleClear} disabled={logs.length === 0}>
          <Trash2 className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </PageHeader>

      {/* Status bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <Terminal className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{filtered.length} entries</span>
        </div>
        {errorCount > 0 && (
          <Badge variant="destructive" className="gap-1.5">
            <XCircle className="h-3 w-3" />
            {errorCount} errors
          </Badge>
        )}
        {warnCount > 0 && (
          <Badge variant="secondary" className="gap-1.5 border-warning/20 bg-warning/10 text-warning">
            <AlertCircle className="h-3 w-3" />
            {warnCount} warnings
          </Badge>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as 'all' | 'errors')}>
        <TabsList>
          <TabsTrigger value="all">All Logs</TabsTrigger>
          <TabsTrigger value="errors">Errors Only</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs by message, detail, or company..."
            className="pl-9"
          />
        </div>
        <Select value={levelFilter} onValueChange={(v) => setLevelFilter(v as LogLevel | 'all')}>
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            <SelectItem value="debug">Debug</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="warn">Warning</SelectItem>
            <SelectItem value="error">Error</SelectItem>
            <SelectItem value="success">Success</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as LogCategory | 'all')}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="research">Research</SelectItem>
            <SelectItem value="ai_generation">AI Generation</SelectItem>
            <SelectItem value="email_send">Email Send</SelectItem>
            <SelectItem value="queue">Queue</SelectItem>
            <SelectItem value="auth">Auth</SelectItem>
            <SelectItem value="api">API</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Log entries */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Terminal}
              title="No log entries"
              description={
                logs.length === 0
                  ? 'System logs will appear here as campaigns run.'
                  : 'No logs match your current filters.'
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="border-b py-3">
            <CardTitle className="flex items-center gap-2 text-sm font-mono">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              outreachos@logs:~$
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[600px] overflow-y-auto scrollbar-thin">
              {filtered.map((log, index) => {
                const config = levelConfig[log.level];
                const Icon = config.icon;

                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(index * 0.01, 0.3) }}
                    className="group flex items-start gap-3 border-b border-border/50 px-4 py-3 transition-colors hover:bg-muted/30"
                  >
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${config.bg}`}>
                      <Icon className={`h-3.5 w-3.5 ${config.color}`} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                        </span>
                        <span className={`font-mono text-[10px] font-bold ${config.color}`}>
                          {config.label}
                        </span>
                        <Badge variant="outline" className="text-[10px] py-0">
                          {categoryLabels[log.category]}
                        </Badge>
                        {log.company && (
                          <span className="text-xs text-muted-foreground">· {log.company}</span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-medium">{log.message}</p>
                      {log.detail && (
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground leading-relaxed">
                          {log.detail}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => handleCopy(log)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
