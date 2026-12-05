import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedUser } from './auth.js';

type Role = AuthenticatedUser['role'];

export function requireRoles(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to access this resource.' });
    }
    return next();
  };
}

/**
 * Ensures organization accounts are verified/approved by an administrator
 * before accessing assigned sensitive support requests or case notes.
 */
export function requireApprovedOrganization(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role === 'ADMIN') return next();

  if (req.user.role !== 'SUPPORT_ORG' && req.user.role !== 'ORG_STAFF') {
    return res.status(403).json({ error: 'Organization role required.' });
  }
  if (!req.user.organizationId) {
    return res.status(403).json({ error: 'No organization profile linked to this account.' });
  }
  if (req.user.organizationApprovalStatus !== 'APPROVED') {
    return res.status(403).json({
      error: 'Organization verification pending. Your organization must be approved by an administrator before accessing assigned requests.',
      code: 'ORG_NOT_APPROVED',
    });
  }
  return next();
}
