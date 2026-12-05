import crypto from 'node:crypto';

export function generateSupportReference(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return `HM-${year}-${suffix}`;
}
