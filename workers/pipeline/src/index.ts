import 'dotenv/config';
import { logger } from '@repo/backend';
import { startWorkers } from './workers/pipeline.js';

const workers = startWorkers();
logger.info({ workers: workers.length }, 'OutreachOS pipeline started');

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    logger.info({ signal }, 'shutting down pipeline');
    await Promise.all(workers.map((w) => w.close()));
    process.exit(0);
  });
}

process.on('unhandledRejection', (reason) => {
  logger.error({ error: reason instanceof Error ? reason.message : String(reason) }, 'unhandled rejection');
});