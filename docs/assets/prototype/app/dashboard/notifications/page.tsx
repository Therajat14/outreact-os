'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Check,
  CheckCheck,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Info,
  Trash2,
  Settings,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type NotificationType = 'email_reply' | 'campaign_completed' | 'error' | 'success' | 'info';
type NotificationPriority = 'high' | 'normal' | 'low';

interface NotificationItem {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'n1',
    type: 'email_reply',
    priority: 'high',
    title: 'Reply from Stripe',
    message: 'Sarah Chen replied to your email about AI-powered API testing.',
    timestamp: '2 minutes ago',
    read: false,
    actionUrl: '/dashboard/email-history',
  },
  {
    id: 'n2',
    type: 'error',
    priority: 'high',
    title: 'Email bounced',
    message: 'Email to zeno@resend.com bounced. The recipient address does not exist.',
    timestamp: '15 minutes ago',
    read: false,
    actionUrl: '/dashboard/email-history',
  },
  {
    id: 'n3',
    type: 'campaign_completed',
    priority: 'normal',
    title: 'Campaign completed',
    message: 'Healthcare Tech Leaders has finished sending all 56 emails. 19 replies received so far.',
    timestamp: '1 hour ago',
    read: false,
    actionUrl: '/dashboard/campaigns',
  },
  {
    id: 'n4',
    type: 'success',
    priority: 'normal',
    title: 'AI provider connected',
    message: 'OpenAI (GPT-4o) has been connected and tested successfully.',
    timestamp: '3 hours ago',
    read: true,
  },
  {
    id: 'n5',
    type: 'info',
    priority: 'low',
    title: 'Weekly report available',
    message: 'Your weekly outreach report is ready. 412 emails sent, 58 replies, 68% open rate.',
    timestamp: '5 hours ago',
    read: true,
  },
  {
    id: 'n6',
    type: 'email_reply',
    priority: 'high',
    title: 'Reply from Linear',
    message: 'Karri Saarinen is interested in a call. Check the email for details.',
    timestamp: '8 hours ago',
    read: true,
    actionUrl: '/dashboard/email-history',
  },
  {
    id: 'n7',
    type: 'error',
    priority: 'high',
    title: 'Research failed',
    message: 'Company research failed for GitHub. The website may be blocking automated requests.',
    timestamp: '12 hours ago',
    read: true,
    actionUrl: '/dashboard/companies',
  },
  {
    id: 'n8',
    type: 'info',
    priority: 'low',
    title: 'Queue resumed',
    message: 'The processing queue has been resumed. 23 jobs are now running.',
    timestamp: '1 day ago',
    read: true,
    actionUrl: '/dashboard/queue',
  },
];

const typeConfig: Record<NotificationType, { icon: typeof Bell; color: string; bg: string }> = {
  email_reply: { icon: Mail, color: 'text-primary', bg: 'bg-primary/10' },
  campaign_completed: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10' },
  error: { icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10' },
  success: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10' },
  info: { icon: Info, color: 'text-muted-foreground', bg: 'bg-muted' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success('Notification deleted');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}.`
            : 'You are all caught up.'
        }
      >
        <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all read
        </Button>
      </PageHeader>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
        <TabsList>
          <TabsTrigger value="all">
            All
            <Badge variant="secondary" className="ml-2 text-xs">{notifications.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge className="ml-2 bg-primary text-primary-foreground text-xs">{unreadCount}</Badge>
            )}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Bell}
              title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
              description={
                filter === 'unread'
                  ? 'You have read everything. New activity will appear here.'
                  : 'Notifications about replies, campaign completions, and errors will appear here.'
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((notification, index) => {
              const config = typeConfig[notification.type];
              const Icon = config.icon;

              return (
                <motion.div
                  key={notification.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Card
                    className={`transition-colors hover:bg-muted/30 ${
                      !notification.read ? 'border-primary/30 bg-primary/5' : ''
                    }`}
                  >
                    <CardContent className="flex items-start gap-3 p-4">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.bg}`}>
                        <Icon className={`h-4 w-4 ${config.color}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{notification.title}</p>
                          {!notification.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          )}
                          {notification.priority === 'high' && (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0">High</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                          {notification.message}
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">{notification.timestamp}</span>
                          {notification.actionUrl && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-xs" asChild>
                              <a href={notification.actionUrl}>View details</a>
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleMarkRead(notification.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(notification.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Notification preferences hint */}
      <Card>
        <CardContent className="flex items-center gap-3 p-4">
          <Settings className="h-4 w-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Notification preferences can be configured in{' '}
            <a href="/dashboard/settings" className="text-primary hover:underline">Settings</a>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
