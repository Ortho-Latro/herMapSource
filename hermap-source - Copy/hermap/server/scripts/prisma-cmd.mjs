import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
const isSqlite = dbUrl.startsWith('file:') || process.env.DB_PROVIDER === 'sqlite';
const schema = isSqlite ? 'prisma/schema.sqlite.prisma' : 'prisma/schema.prisma';

const args = process.argv.slice(2).join(' ');
console.log(`[Prisma] Using ${isSqlite ? 'SQLite' : 'PostgreSQL'} schema: ${schema}`);
execSync(`npx prisma ${args} --schema=${schema}`, {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: dbUrl },
});
