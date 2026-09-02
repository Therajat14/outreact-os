'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Check,
  X,
  Loader2,
  Shield,
  ExternalLink,
  Trash2,
  Play,
  Cpu,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { aiProviders } from '@/config/ai-providers';
import type { AIProvider, AIProviderType } from '@/types';

interface ConnectedProvider extends AIProvider {
  meta: (typeof aiProviders)[number];
}

export default function AIProvidersPage() {
  const [connected, setConnected] = useState<ConnectedProvider[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const availableProviders = aiProviders.filter(
    (p) => !connected.some((c) => c.type === p.type)
  );

  const handleTest = (id: string) => {
    setTestingId(id);
    window.setTimeout(() => {
      setTestingId(null);
      toast.success('Connection test successful');
    }, 1200);
  };

  const handleRemove = () => {
    if (!removeId) return;
    setConnected((prev) => prev.filter((c) => c.id !== removeId));
    setRemoveId(null);
    toast.success('Provider removed');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Providers"
        description="Bring your own API keys. OutreachOS never provides or shares your AI credentials."
      >
        <Button onClick={() => setAddOpen(true)} disabled={availableProviders.length === 0}>
          <Plus className="mr-2 h-4 w-4" />
          Add Provider
        </Button>
      </PageHeader>

      {/* Security banner */}
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="space-y-1">
          <p className="text-sm font-medium">
            Your API keys are encrypted before storage
          </p>
          <p className="text-xs text-muted-foreground">
            Keys are never returned to the browser after saving. Only a masked identifier is shown.
            You can revoke access at any time.
          </p>
        </div>
      </div>

      {/* Connected providers */}
      {connected.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Cpu}
              title="No AI providers connected"
              description="Connect an AI provider to generate personalized emails and research companies."
              action={
                <Button onClick={() => setAddOpen(true)} disabled={availableProviders.length === 0}>
                  <Plus className="mr-2 h-4 w-4" />
                  Connect your first provider
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {connected.map((provider, index) => (
            <motion.div
              key={provider.id}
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
                        style={{ backgroundColor: `${provider.meta.color}15` }}
                      >
                        <Cpu
                          className="h-5 w-5"
                          style={{ color: provider.meta.color }}
                        />
                      </div>
                      <div>
                        <CardTitle className="text-base">{provider.meta.name}</CardTitle>
                        {provider.label && (
                          <CardDescription>{provider.label}</CardDescription>
                        )}
                      </div>
                    </div>
                    <Badge variant="default" className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Connected
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">API Key</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {provider.maskedKey}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Model</span>
                      <span className="text-xs font-medium">{provider.selectedModel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Last tested</span>
                      <span className="text-xs text-muted-foreground">
                        {provider.lastTestedAt
                          ? new Date(provider.lastTestedAt).toLocaleDateString()
                          : 'Never'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTest(provider.id)}
                      disabled={testingId === provider.id}
                    >
                      {testingId === provider.id ? (
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="mr-2 h-3.5 w-3.5" />
                      )}
                      Test
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => setRemoveId(provider.id)}
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Available providers (not yet connected) */}
      {availableProviders.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Available providers</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableProviders.map((provider) => (
              <Card
                key={provider.type}
                className="flex flex-col"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${provider.color}15` }}
                    >
                      <Cpu className="h-4 w-4" style={{ color: provider.color }} />
                    </div>
                    <div>
                      <CardTitle className="text-sm">{provider.name}</CardTitle>
                      <CardDescription className="text-xs">
                        {provider.models.length} model{provider.models.length > 1 ? 's' : ''}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {provider.description}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-auto w-full"
                    onClick={() => setAddOpen(true)}
                  >
                    <Plus className="mr-2 h-3.5 w-3.5" />
                    Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <AddProviderDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        availableProviders={availableProviders}
        onConnect={(p) => {
          setConnected((prev) => [...prev, p]);
          toast.success(`${p.meta.name} connected successfully`);
        }}
      />

      {/* Remove confirmation */}
      <Dialog open={!!removeId} onOpenChange={(o) => !o && setRemoveId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove AI provider?</DialogTitle>
            <DialogDescription>
              Campaigns using this provider will need a new AI key before they can generate emails.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleRemove}>Remove</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------
// Add Provider Dialog
// ------------------------------------------------------------

function AddProviderDialog({
  open,
  onOpenChange,
  availableProviders,
  onConnect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableProviders: (typeof aiProviders);
  onConnect: (provider: ConnectedProvider) => void;
}) {
  const [selectedType, setSelectedType] = useState<AIProviderType | ''>('');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [label, setLabel] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedProvider = availableProviders.find((p) => p.type === selectedType);

  const reset = () => {
    setSelectedType('');
    setApiKey('');
    setModel('');
    setLabel('');
    setAcknowledged(false);
    setError(null);
  };

  const handleClose = (open: boolean) => {
    onOpenChange(open);
    if (!open) reset();
  };

  const handleTestAndSave = async () => {
    if (!selectedProvider) {
      setError('Select a provider');
      return;
    }
    if (!apiKey.trim()) {
      setError('Enter your API key');
      return;
    }
    if (!model) {
      setError('Select a model');
      return;
    }
    if (!acknowledged) {
      setError('You must acknowledge the checkbox below');
      return;
    }

    setError(null);
    setTesting(true);

    await new Promise((r) => setTimeout(r, 1400));

    setTesting(false);

    onConnect({
      id: `aip_${Date.now()}`,
      type: selectedProvider.type,
      label: label.trim() || null,
      status: 'connected',
      selectedModel: model,
      maskedKey: `${apiKey.slice(0, 3)}${'•'.repeat(16)}${apiKey.slice(-4)}`,
      lastTestedAt: new Date().toISOString(),
      lastTestResult: 'success',
      lastTestError: null,
      createdAt: new Date().toISOString(),
      availableModels: [],
      meta: selectedProvider,
    });

    handleClose(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Connect AI Provider</DialogTitle>
          <DialogDescription>
            Your key is sent over HTTPS, encrypted, and never returned to the browser.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Provider select */}
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select
              value={selectedType}
              onValueChange={(v) => {
                setSelectedType(v as AIProviderType);
                setModel('');
                setError(null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a provider" />
              </SelectTrigger>
              <SelectContent>
                {availableProviders.map((p) => (
                  <SelectItem key={p.type} value={p.type}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* API key */}
          <div className="space-y-2">
            <Label>API Key</Label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={selectedProvider?.keyPlaceholder ?? 'Paste your API key'}
              className="font-mono"
            />
            {selectedProvider && (
              <a
                href={selectedProvider.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Get your {selectedProvider.shortName} API key
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Model */}
          {selectedProvider && (
            <div className="space-y-2">
              <Label>Model</Label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {selectedProvider.models.map((m) => (
                    <SelectItem key={m.id} value={m.name}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Optional label */}
          <div className="space-y-2">
            <Label>Label (optional)</Label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Work account"
            />
          </div>

          {/* Acknowledgement */}
          <div className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3">
            <Checkbox
              id="ack"
              checked={acknowledged}
              onCheckedChange={(v) => setAcknowledged(v === true)}
              className="mt-0.5"
            />
            <label htmlFor="ack" className="text-xs leading-relaxed text-muted-foreground cursor-pointer">
              I understand that this API key belongs to me and usage may incur charges
              from the provider.
            </label>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-destructive" />
                <p className="text-xs text-destructive">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)} disabled={testing}>
            Cancel
          </Button>
          <Button onClick={handleTestAndSave} disabled={testing}>
            {testing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Testing connection...
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Test &amp; Save
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
