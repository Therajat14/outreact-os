import { cn } from '@/lib/utils';
import type { CampaignStatus, EmailStatus, ResearchStatus } from '@/types';

const campaignStatusConfig: Record<
  CampaignStatus,
  { label: string; className: string; dotClass: string }
> = {
  active: {
    label: 'Active',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  running: {
    label: 'Running',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  paused: {
    label: 'Paused',
    className: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  completed: {
    label: 'Completed',
    className: 'bg-primary/10 text-primary border-primary/20',
    dotClass: 'bg-primary',
  },
  draft: {
    label: 'Draft',
    className: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  },
  researching: {
    label: 'Researching',
    className: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  generating: {
    label: 'Generating',
    className: 'bg-primary/10 text-primary border-primary/20',
    dotClass: 'bg-primary',
  },
  ready: {
    label: 'Ready',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  failed: {
    label: 'Failed',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
  },
};

const emailStatusConfig: Record<
  EmailStatus,
  { label: string; className: string; dotClass: string }
> = {
  sent: {
    label: 'Sent',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  pending: {
    label: 'Pending',
    className: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  pending_review: {
    label: 'Pending Review',
    className: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  queued: {
    label: 'Queued',
    className: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  },
  failed: {
    label: 'Failed',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
  },
  replied: {
    label: 'Replied',
    className: 'bg-primary/10 text-primary border-primary/20',
    dotClass: 'bg-primary',
  },
  bounced: {
    label: 'Bounced',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
  },
  draft: {
    label: 'Draft',
    className: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  },
  approved: {
    label: 'Approved',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
  },
};

const researchStatusConfig: Record<
  ResearchStatus,
  { label: string; className: string; dotClass: string }
> = {
  pending: {
    label: 'Pending',
    className: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  },
  researching: {
    label: 'Researching',
    className: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  completed: {
    label: 'Completed',
    className: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  failed: {
    label: 'Failed',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
  },
};

type StatusType = 'campaign' | 'email' | 'research';

export function StatusBadge({
  status,
  type = 'campaign',
  className,
}: {
  status: CampaignStatus | EmailStatus | ResearchStatus | undefined;
  type?: StatusType;
  className?: string;
}) {
  if (!status) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground',
          className
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        Unknown
      </span>
    );
  }
  const config =
    type === 'campaign'
      ? campaignStatusConfig[status as CampaignStatus]
      : type === 'email'
      ? emailStatusConfig[status as EmailStatus]
      : researchStatusConfig[status as ResearchStatus];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dotClass)} />
      {config.label}
    </span>
  );
}
