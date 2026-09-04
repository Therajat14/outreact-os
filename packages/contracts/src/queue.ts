// ============================================================
// Queue names and job types shared between the API (producer)
// and the worker process (consumer).
// ============================================================

export const QUEUE_NAMES = {
  research: 'research',
  generate: 'generate',
  send: 'send',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export interface ResearchJobData {
  queueJobId: string;
  campaignId: string;
  companyId: string;
  userId: string;
}

export interface GenerateJobData {
  queueJobId: string;
  campaignId: string;
  companyId: string;
  userId: string;
}

export interface SendJobData {
  queueJobId: string;
  emailId: string;
  campaignId: string;
  companyId: string;
  userId: string;
}

export type JobData = ResearchJobData | GenerateJobData | SendJobData;

export const WORKER_NAMES = {
  research: 'research-worker',
  generate: 'generate-worker',
  send: 'send-worker',
} as const;

export type WorkerName = (typeof WORKER_NAMES)[keyof typeof WORKER_NAMES];