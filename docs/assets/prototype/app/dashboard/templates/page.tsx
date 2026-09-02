'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Edit3, FileText, Mail, Plus, Trash2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { mockTemplates } from '@/lib/mock-data';
import type { EmailTemplate } from '@/types';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(mockTemplates);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', subject: '', body: '' });

  const startCreate = () => { setEditing(null); setForm({ name: '', subject: '', body: '' }); setOpen(true); };
  const startEdit = (template: EmailTemplate) => { setEditing(template); setForm({ name: template.name, subject: template.subject, body: template.body }); setOpen(true); };
  const save = () => {
    if (!form.name.trim() || !form.subject.trim() || !form.body.trim()) { toast.error('Complete all template fields'); return; }
    if (editing) setTemplates((items) => items.map((item) => item.id === editing.id ? { ...item, ...form } : item));
    else setTemplates((items) => [{ id: `tpl_${Date.now()}`, ...form, createdAt: new Date().toISOString(), usageCount: 0 }, ...items]);
    setOpen(false); toast.success(editing ? 'Template updated' : 'Template created');
  };
  const remove = () => { if (!deleteId) return; setTemplates((items) => items.filter((item) => item.id !== deleteId)); setDeleteId(null); toast.success('Template deleted'); };
  const copy = (body: string) => { void navigator.clipboard.writeText(body); toast.success('Template copied'); };

  return <div className="space-y-6"><PageHeader title="Templates" description="Reusable AI prompts and email patterns for every campaign."><Button onClick={startCreate}><Plus className="mr-2 h-4 w-4" />New template</Button></PageHeader>{templates.length === 0 ? <Card><CardContent><EmptyState icon={FileText} title="No templates yet" description="Create your first reusable outreach template." action={<Button onClick={startCreate}>Create template</Button>} /></CardContent></Card> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{templates.map((template, index) => <motion.div key={template.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}><Card className="flex h-full flex-col"><CardHeader><div className="flex items-center justify-between"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10"><Mail className="h-4 w-4 text-primary" /></div><Badge variant="secondary"><TrendingUp className="mr-1 h-3 w-3" />{template.usageCount} uses</Badge></div><CardTitle className="text-base">{template.name}</CardTitle><CardDescription className="truncate">{template.subject}</CardDescription></CardHeader><CardContent className="flex-1"><p className="line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{template.body}</p></CardContent><CardFooter className="gap-1 border-t"><Button variant="ghost" size="sm" onClick={() => copy(template.body)}><Copy className="mr-1.5 h-3.5 w-3.5" />Copy</Button><Button variant="ghost" size="sm" onClick={() => startEdit(template)}><Edit3 className="mr-1.5 h-3.5 w-3.5" />Edit</Button><Button variant="ghost" size="icon" className="ml-auto text-destructive" onClick={() => setDeleteId(template.id)}><Trash2 className="h-3.5 w-3.5" /></Button></CardFooter></Card></motion.div>)}</div>}<Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{editing ? 'Edit template' : 'Create template'}</DialogTitle><DialogDescription>Use variables such as {'{{company}}'}, {'{{firstName}}'}, and {'{{industry}}'}.</DialogDescription></DialogHeader><div className="space-y-4"><div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="SaaS founder outreach" /></div><div className="space-y-2"><Label>Subject</Label><Input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Quick question about {{company}}" /></div><div className="space-y-2"><Label>Body</Label><Textarea value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} rows={9} placeholder="Hi {{firstName}}," /></div></div><DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>{editing ? 'Save changes' : 'Create template'}</Button></DialogFooter></DialogContent></Dialog><Dialog open={!!deleteId} onOpenChange={(isOpen) => !isOpen && setDeleteId(null)}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Delete template?</DialogTitle><DialogDescription>This action cannot be undone.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="destructive" onClick={remove}>Delete</Button></DialogFooter></DialogContent></Dialog></div>;
}
