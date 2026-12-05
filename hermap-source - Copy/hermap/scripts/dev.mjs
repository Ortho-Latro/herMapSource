import { spawn } from 'node:child_process';

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  throw new Error('Run this script with `npm run dev` so the npm CLI can be resolved.');
}

const children = [
  spawn(process.execPath, [npmCli, '--prefix', 'server', 'run', 'dev'], { stdio: 'inherit' }),
  spawn(process.execPath, [npmCli, '--prefix', 'client', 'run', 'dev'], { stdio: 'inherit' }),
];
let stopping = false;

function stopAll(signal = 'SIGINT') {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed) child.kill(signal);
  }
}

for (const child of children) {
  child.on('error', (error) => {
    console.error('[Dev] Failed to start a development server:', error);
    process.exitCode = 1;
    stopAll('SIGTERM');
  });
  child.on('exit', (code) => {
    if (!stopping) {
      process.exitCode = code || 1;
      stopAll();
    }
  });
}

process.on('SIGINT', () => stopAll('SIGINT'));
process.on('SIGTERM', () => stopAll('SIGTERM'));
