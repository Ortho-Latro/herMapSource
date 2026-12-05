import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url':
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { buildHelmetMiddleware, globalRateLimiter, verifyCsrf } from './middleware/security.js';
import adminRoutes from './routes/admin.routes.js';
import aiRoutes from './routes/ai.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import authRoutes from './routes/auth.routes.js';
import awarenessRoutes from './routes/awareness.routes.js';
import contactRoutes from './routes/contact.routes.js';
import locationsRoutes from './routes/locations.routes.js';
import marketplaceRoutes from './routes/marketplace.routes.js';
import organizationsRoutes from './routes/organizations.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import usersRoutes from './routes/users.routes.js';

const clientDistPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../client/dist',
);

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(buildHelmetMiddleware());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    }),
  );
  app.use(globalRateLimiter);
  app.use(express.json({ limit: '250kb' }));
  app.use(cookieParser(env.cookieSecret));
  app.use(verifyCsrf);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      platform: 'የእሷMAP (HERMAP)',
      demoMode: env.demoMode,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/locations', locationsRoutes);
  app.use('/api/marketplace', marketplaceRoutes);
  app.use('/api/awareness', awarenessRoutes);
  app.use('/api/organizations', organizationsRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/contact', contactRoutes);

  app.use(express.static(clientDistPath));

  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) {
      return next();
    }

    res.sendFile(resolve(clientDistPath, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
  
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
