import { prisma } from '../config/db.js';

interface AuditInput {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
  ipAddress?: string | null;
}

const REDACTED_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'secret',
  'apiKey',
  'description',
  'incidentDescription',
  'note',
  'body',
]);

/**
 * Writes security & administrative audit events without ever persisting
 * passwords, tokens, API keys, or private incident descriptions.
 */
export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    let safeMeta: Record<string, string | number | boolean | null> | undefined;
    if (input.metadata) {
      safeMeta = {};
      for (const [k, v] of Object.entries(input.metadata)) {
        if (!REDACTED_KEYS.has(k)) {
          safeMeta[k] = v;
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId ?? null,
        metadataJson: safeMeta ? JSON.stringify(safeMeta) : null,
        ipAddress: input.ipAddress ? input.ipAddress.slice(0, 64) : null,
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit entry:', (err as Error).message);
  }
}
