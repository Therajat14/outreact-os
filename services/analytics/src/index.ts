import 'dotenv/config';
import { createServiceApp, bootService } from '@repo/backend';
import { dashboardRoutes } from './routes/dashboard.js';
import { analyticsRoutes } from './routes/analytics.js';
import { queueRoutes } from './routes/queue.js';
import { notificationRoutes } from './routes/notifications.js';

const app = createServiceApp({
  name: 'analytics',
  port: Number(process.env.PORT ?? 3105),
  routes: (app) => {
    app.use('/api/v1/dashboard', dashboardRoutes);
    app.use('/api/v1/analytics', analyticsRoutes);
    app.use('/api/v1/queue', queueRoutes);
    app.use('/api/v1/notifications', notificationRoutes);
  },
});

bootService(app, 'analytics', Number(process.env.PORT ?? 3105));