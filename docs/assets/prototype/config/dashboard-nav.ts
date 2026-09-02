import {
  LayoutDashboard,
  Send,
  Building2,
  FileText,
  BarChart3,
  Mail,
  Activity,
  Cpu,
  Settings,
  User,
  Plug,
  Bell,
  Code2,
  Gauge,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const dashboardNav: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Outreach',
    items: [
      { title: 'Campaigns', href: '/dashboard/campaigns', icon: Send },
      { title: 'Companies', href: '/dashboard/companies', icon: Building2 },
      { title: 'Email History', href: '/dashboard/email-history', icon: Mail },
      { title: 'Templates', href: '/dashboard/templates', icon: FileText },
    ],
  },
  {
    label: 'AI',
    items: [
      { title: 'AI Providers', href: '/dashboard/ai-providers', icon: Cpu },
      { title: 'AI Usage', href: '/dashboard/ai-usage', icon: Gauge },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { title: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Integrations',
    items: [
      { title: 'Email Accounts', href: '/dashboard/integrations', icon: Plug },
    ],
  },
  {
    label: 'System',
    items: [
      { title: 'Queue Monitor', href: '/dashboard/queue', icon: Activity },
      { title: 'Developer Logs', href: '/dashboard/developer', icon: Code2 },
      { title: 'Notifications', href: '/dashboard/notifications', icon: Bell },
    ],
  },
];

export const dashboardFooterNav: NavItem[] = [
  { title: 'Profile', href: '/dashboard/profile', icon: User },
  { title: 'Settings', href: '/dashboard/settings', icon: Settings },
];

// Flat list for backward compatibility with components that expect a flat array
export const dashboardNavFlat: NavItem[] = dashboardNav.flatMap((g) => g.items);
