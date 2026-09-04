import { Queue } from 'bullmq';
import { QUEUE_NAMES, type GenerateJobData, type ResearchJobData, type SendJobData } from '@repo/contracts';
import { logger } from './logger.js';

const connection = { url: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379' };

export const researchQueue = new Queue<ResearchJobData>(QUEUE_NAMES.research, { connection });
export const generateQueue = new Queue<GenerateJobData>(QUEUE_NAMES.generate, { connection });
export const sendQueue = new Queue<SendJobData>(QUEUE_NAMES.send, { connection });

export const queues: Record<string, Queue> = {
  [QUEUE_NAMES.research]: researchQueue,
  [QUEUE_NAMES.generate]: generateQueue,
  [QUEUE_NAMES.send]: sendQueue,
};

export async function queueStatus(queue: Queue): Promise<'paused' | 'running'> {
  return (await queue.isPaused()) ? 'paused' : 'running';
}

export async function enqueueResearch(data: ResearchJobData, attempts = 2): Promise<string | undefined> {
  const job = await researchQueue.add('research', data, {
    attempts,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: 200,
    removeOnFail: 500,
  });
  logger.debug({ queue: 'research', jobId: job.id, companyId: data.companyId }, 'enqueued research job');
  return job.id;
}

export async function enqueueGenerate(data: GenerateJobData, attempts = 2): Promise<string | undefined> {
  const job = await generateQueue.add('generate', data, {
    attempts,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: 200,
    removeOnFail: 500,
  });
  logger.debug({ queue: 'generate', jobId: job.id, companyId: data.companyId }, 'enqueued generate job');
  return job.id;
}

export async function enqueueSend(data: SendJobData, attempts = 3): Promise<string | undefined> {
  const job = await sendQueue.add('send', data, {
    attempts,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 200,
    removeOnFail: 500,
  });
  logger.debug({ queue: 'send', jobId: job.id, emailId: data.emailId }, 'enqueued send job');
  return job.id;
}

export async function closeQueues(): Promise<void> {
  await Promise.allSettled([researchQueue.close(), generateQueue.close(), sendQueue.close()]);
}