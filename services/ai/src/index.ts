import 'dotenv/config';
import { createServiceApp, bootService } from '@repo/backend';
import { aiProviderRoutes } from './routes/ai-providers.js';
import { aiUsageRoutes } from './routes/ai-usage.js';

const app = createServiceApp({
  name: 'ai',
  port: Number(process.env.PORT ?? 3104),
  routes: (app) => {
    app.use('/api/v1/ai-providers', aiProviderRoutes);
    app.use('/api/v1/ai-usage', aiUsageRoutes);
  },
});

bootService(app, 'ai', Number(process.env.PORT ?? 3104));