import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isProd = process.env.NODE_ENV === 'production';

function requireSecret(name: string, fallback: string): string {
  const val = process.env[name];
  if (val && val.length >= 16) return val;
  if (isProd) {
    throw new Error(`Security error: ${name} must be configured (>= 16 chars) in production.`);
  }
  return fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  jwtSecret: requireSecret('JWT_SECRET', 'hermap-dev-jwt-secret-change-in-production-2026'),
  cookieSecret: requireSecret('COOKIE_SECRET', 'hermap-dev-cookie-secret-change-in-production-2026'),
  csrfSecret: requireSecret('CSRF_SECRET', 'hermap-dev-csrf-secret-change-in-production-2026'),
  aiProvider: (process.env.AI_PROVIDER || 'mock').toLowerCase(), // mock | openai | gemini
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  demoMode: process.env.DEMO_MODE !== 'false',
  dataRetentionDays: Number(process.env.DATA_RETENTION_DAYS || 365),
};
