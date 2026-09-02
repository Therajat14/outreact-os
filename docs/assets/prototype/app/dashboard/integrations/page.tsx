'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Check,
  X,
  Loader2,
  Shield,
  Plug,
  Trash2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface EmailAccountState {
  type: 'gmail' | 'outlook';
  name: string;
  description: string;
  color: string;
  connected: boolean;
  email: string | null;
  connectedAt: string | null;
  lastSyncAt: string | null;
}

const initialAccounts: EmailAccountState[] = [
  {
    type: 'gmail',
    name: 'Gmail',
    description: 'Send approved campaigns from your Google account using OAuth.',
    color: '#ea4335',
    connected: false,
    email: null,
    connectedAt: null,
    lastSyncAt: null,
  },
  {
    type: 'outlook',
    name: 'Outlook',
    description: 'Send approved campaigns from your Microsoft 365 account using OAuth.',
    color: '#0078d4',
    connected: false,
    email: null,
    connectedAt: null,
    lastSyncAt: null,
  },
];

export default function IntegrationsPage() {
  const [accounts, setAccounts] = useState<EmailAccountState[]>(initialAccounts);
  const [connecting, setConnecting] = useState<'gmail' | 'outlook' | null>(null);
  const [disconnectType, setDisconnectType] = useState<'gmail' | 'outlook' | null>(null);

  const handleConnect = async (type: 'gmail' | 'outlook') => {
    setConnecting(type);
    await new Promise((r) => setTimeout(r, 1500));
    setAccounts((prev) =>
      prev.map((a) =>
        a.type === type
          ? {
              ...a,
              connected: true,
              email: 'alex@outreachos.com',
              connectedAt: new Date().toISOString(),
              lastSyncAt: new Date().toISOString(),
            }
          : a
      )
    );
    setConnecting(null);
    toast.success(`${type === 'gmail' ? 'Gmail' : 'Outlook'} connected successfully`);
  };

  const handleDisconnect = () => {
    if (!disconnectType) return;
    setAccounts((prev) =>
      prev.map((a) =>
        a.type === disconnectType
          ? { ...a, connected: false, email: null, connectedAt: null, lastSyncAt: null }
          : a
      )
    );
    const name = disconnectType === 'gmail' ? 'Gmail' : 'Outlook';
    setDisconnectType(null);
    toast.success(`${name} disconnected`);
  };

  const handleReconnect = (type: 'gmail' | 'outlook') => {
    setAccounts((prev) =>
      prev.map((a) =>
        a.type === type ? { ...a, lastSyncAt: new Date().toISOString() } : a
      )
    );
    toast.success(`${type === 'gmail' ? 'Gmail' : 'Outlook'} reconnected`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email Accounts"
        description="Connect your email account to send approved outreach emails."
      />

      {/* Security banner */}
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="space-y-1">
          <p className="text-sm font-medium">
            Email accounts use OAuth — we never ask for your password
          </p>
          <p className="text-xs text-muted-foreground">
            OutreachOS requests limited permission to send emails on your behalf. You can
            revoke access at any time from your provider settings.
          </p>
        </div>
      </div>

      {/* Email account cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {accounts.map((account, index) => (
          <motion.div
            key={account.type}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${account.color}15` }}
                    >
                      <Mail
                        className="h-5 w-5"
                        style={{ color: account.color }}
                      />
                    </div>
                    <div>
                      <CardTitle className="text-base">{account.name}</CardTitle>
                      <CardDescription className="text-xs">
                        OAuth 2.0
                      </CardDescription>
                    </div>
                  </div>
                  {account.connected ? (
                    <Badge variant="default" className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Not connected</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{account.description}</p>

                {account.connected && (
                  <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Account</span>
                      <span className="text-xs font-medium">{account.email}</span>
                    </div>
                    {account.connectedAt && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Connected</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(account.connectedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {account.lastSyncAt && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Last sync</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(account.lastSyncAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2">
                  {account.connected ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReconnect(account.type)}
                      >
                        <RefreshCw className="mr-2 h-3.5 w-3.5" />
                        Reconnect
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => setDisconnectType(account.type)}
                      >
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleConnect(account.type)}
                      disabled={connecting === account.type}
                    >
                      {connecting === account.type ? (
                        <>
                          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <Plug className="mr-2 h-3.5 w-3.5" />
                          Connect {account.name}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Other integrations placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Other Integrations</CardTitle>
          <CardDescription>
            Additional integrations coming soon.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-lg border border-dashed p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
              <Plug className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">More providers</p>
              <p className="text-xs text-muted-foreground">
                SMTP, SendGrid, Postmark, and Resend integrations are on the roadmap.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disconnect confirmation */}
      <Dialog open={!!disconnectType} onOpenChange={(o) => !o && setDisconnectType(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Disconnect {disconnectType === 'gmail' ? 'Gmail' : 'Outlook'}?</DialogTitle>
            <DialogDescription>
              You will no longer be able to send emails from this account. Running campaigns
              will be paused until you reconnect.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisconnectType(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDisconnect}>Disconnect</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
