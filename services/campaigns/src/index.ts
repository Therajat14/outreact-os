import 'dotenv/config';
import { createServiceApp, bootService } from '@repo/backend';
import { campaignRoutes } from './routes/campaigns.js';
import { companyRoutes } from './routes/companies.js';
import { templateRoutes } from './routes/templates.js';
import { csvRoutes } from './routes/csv.js';

const app = createServiceApp({
  name: 'campaigns',
  port: Number(process.env.PORT ?? 3102),
  routes: (app) => {
    app.use('/api/v1/campaigns', campaignRoutes);
    app.use('/api/v1/companies', companyRoutes);
    app.use('/api/v1/templates', templateRoutes);
    app.use('/api/v1/csv', csvRoutes);
  },
});

bootService(app, 'campaigns', Number(process.env.PORT ?? 3102));