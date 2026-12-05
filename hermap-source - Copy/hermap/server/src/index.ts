import { prisma } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[Server] የእሷMAP (HERMAP) API listening on http://localhost:${env.port}`);
  console.log(`[Server] AI Provider mode: ${env.aiProvider}`);
});

async function shutdown() {
  console.log('[Server] Shutting down gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
