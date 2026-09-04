import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { logger } from './logger.js';
import { errorHandler, notFound } from './error.js';

export interface ServiceAppOptions {
  name: string;
  port: number;
  routes?: (app: Express) => void;
}

export function corsOrigins(): string[] {
  return (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function createServiceApp(options: ServiceAppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: corsOrigins(), credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(
    pinoHttp({
      logger: logger.child({ service: options.name }),
      autoLogging: { ignore: (req) => req.method === 'GET' && req.url === '/health' },
    }),
  );

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: options.name, timestamp: new Date().toISOString() });
  });

  options.routes?.(app);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export function bootService(app: Express, name: string, port: number): void {
  app.listen(port, () => {
    logger.info({ service: name, port }, `${name} service listening on http://localhost:${port}`);
  });
}