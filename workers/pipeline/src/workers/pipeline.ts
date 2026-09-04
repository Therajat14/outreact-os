import { Worker } from 'bullmq';
import { QUEUE_NAMES, WORKER_NAMES, type JobData, type ResearchJobData, type GenerateJobData, type SendJobData } from '@repo/contracts';
import { logger } from '@repo/backend';
import { processResearch } from '../services/research.js';
import { processGenerate } from '../services/generate.js';
import { processSend } from '../services/send.js';

const connection = { url: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379' };

function handlerFor(name: string): (data: JobData) => Promise<void> {
  if (name === QUEUE_NAMES.research) return (data) => processResearch(data as ResearchJobData);
  if (name === QUEUE_NAMES.generate) return (data) => processGenerate(data as GenerateJobData);
  if (name === QUEUE_NAMES.send) return (data) => processSend(data as SendJobData);
  throw new Error(`Unknown queue: ${name}`);
}

function buildWorker(queueName: string, workerName: string, concurrency: number): Worker {
  const worker = new Worker(queueName, async (job) => {
    const data = job.data as JobData;
    await handlerFor(queueName)(data);
  }, {
    connection,
    concurrency,
    name: workerName,
  });

  worker.on('completed', (job) => {
    logger.info({ queue: queueName, jobId: job.id }, 'pipeline job completed');
  });
  worker.on('failed', (job, err) => {
    logger.error({ queue: queueName, jobId: job?.id, error: err.message }, 'pipeline job failed');
  });
  worker.on('error', (err) => {
    logger.error({ queue: queueName, error: err.message }, 'pipeline worker error');
  });

  return worker;
}

export function startWorkers(): Worker[] {
  return [
    buildWorker(QUEUE_NAMES.research, WORKER_NAMES.research, 2),
    buildWorker(QUEUE_NAMES.generate, WORKER_NAMES.generate, 2),
    buildWorker(QUEUE_NAMES.send, WORKER_NAMES.send, 1),
  ];
}