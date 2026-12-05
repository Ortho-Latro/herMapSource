import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

export const prisma = new PrismaClient({
  datasources: { db: { url: env.databaseUrl } },
  log: env.isProd ? ['error'] : ['warn', 'error'],
});
