import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/db.js';
import { verifyAuthToken } from '../utils/crypto.js';
import { SUPPORTED_LANGUAGES } from '../validators/schemas.js';
import { AUTH_COOKIE_NAME } from './security.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'GENERAL_USER' | 'SUPPORT_ORG' | 'ORG_STAFF' | 'ADMIN';
  preferredLanguage: (typeof SUPPORTED_LANGUAGES)[number];
  organizationId: string | null;
  organizationApprovalStatus: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function authenticateOptional(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || typeof token !== 'string') return next();

  try {
    const payload = verifyAuthToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        staffMembership: {
          include: {
            organization: {
              select: { id: true, approvalStatus: true },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
      return next();
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role as AuthenticatedUser['role'],
      preferredLanguage: SUPPORTED_LANGUAGES.find(
        (language) => language === user.preferredLanguage,
      ) ?? 'en',
      organizationId: user.staffMembership?.organizationId ?? null,
      organizationApprovalStatus: user.staffMembership?.organization?.approvalStatus ?? null,
    };
  } catch {
    // Invalid/expired cookie is treated as unauthenticated
  }
  return next();
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  await authenticateOptional(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    return next();
  });
}
