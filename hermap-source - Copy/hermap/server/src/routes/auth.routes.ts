import { Router } from 'express';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { recordAuditLog } from '../middleware/audit.js';
import { authenticateOptional, requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { AUTH_COOKIE_NAME, authRateLimiter, issueCsrfCookie } from '../middleware/security.js';
import {
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  signAuthToken,
  verifyPassword,
} from '../utils/crypto.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/csrf', (req, res) => {
  const csrfToken = issueCsrfCookie(req, res);
  res.json({ csrfToken });
});

router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const email = parsed.email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'GENERAL_USER',
        preferredLanguage: parsed.preferredLanguage,
        termsAcceptedAt: new Date(),
        profile: {
          create: {
            fullName: sanitizePlainText(parsed.fullName),
            phone: sanitizePlainText(parsed.phone),
          },
        },
        verification: {
          create: {
            provider: 'FAYDA_DEMO',
            status: 'UNVERIFIED',
          },
        },
      },
      include: { profile: true, verification: true },
    });

    const token = signAuthToken(
      { sub: user.id, role: user.role, tokenVersion: user.tokenVersion },
      false,
    );

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });
    issueCsrfCookie(req, res);

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: 'USER_REGISTERED',
      targetType: 'USER',
      targetId: user.id,
      ipAddress: req.ip,
    });

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        fullName: user.profile?.fullName || '',
        phone: user.profile?.phone || '',
        verificationStatus: user.verification?.status || 'UNVERIFIED',
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const email = parsed.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        verification: true,
        staffMembership: { include: { organization: true } },
      },
    });

    if (!user || !(await verifyPassword(parsed.password, user.passwordHash))) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
      throw new AppError('This account has been deactivated. Contact platform support.', 403);
    }

    const token = signAuthToken(
      { sub: user.id, role: user.role, tokenVersion: user.tokenVersion },
      parsed.rememberMe,
    );

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: parsed.rememberMe ? 14 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
      path: '/',
    });
    issueCsrfCookie(req, res);

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: 'USER_LOGIN',
      targetType: 'USER',
      targetId: user.id,
      ipAddress: req.ip,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        fullName: user.profile?.fullName || '',
        phone: user.profile?.phone || '',
        city: user.profile?.city || '',
        subCity: user.profile?.subCity || '',
        verificationStatus: user.verification?.status || 'UNVERIFIED',
        organizationId: user.staffMembership?.organizationId || null,
        organizationName: user.staffMembership?.organization?.name || null,
        organizationApprovalStatus: user.staffMembership?.organization?.approvalStatus || null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', authenticateOptional, async (req, res) => {
  if (req.user) {
    await recordAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'USER_LOGOUT',
      targetType: 'USER',
      targetId: req.user.id,
      ipAddress: req.ip,
    });
  }
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
  res.json({ message: 'Signed out successfully.' });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        profile: true,
        verification: true,
        staffMembership: { include: { organization: true } },
      },
    });
    if (!user) throw new AppError('User not found', 404);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        fullName: user.profile?.fullName || '',
        phone: user.profile?.phone || '',
        city: user.profile?.city || '',
        subCity: user.profile?.subCity || '',
        verificationStatus: user.verification?.status || 'UNVERIFIED',
        demoReferenceCode: user.verification?.demoReferenceCode || null,
        organizationId: user.staffMembership?.organizationId || null,
        organizationName: user.staffMembership?.organization?.name || null,
        organizationApprovalStatus: user.staffMembership?.organization?.approvalStatus || null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = forgotPasswordSchema.parse(req.body);
    const email = parsed.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    let demoResetToken: string | undefined;
    if (user && user.isActive) {
      const rawToken = generateOpaqueToken(24);
      const tokenHash = sha256Hex(rawToken);
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
      if (env.demoMode && !env.isProd) {
        demoResetToken = rawToken;
      }
      await recordAuditLog({
        actorId: user.id,
        actorRole: user.role,
        action: 'PASSWORD_RESET_REQUESTED',
        targetType: 'USER',
        targetId: user.id,
        ipAddress: req.ip,
      });
    }

    res.json({
      message:
        'If an active account matches that email address, password reset instructions have been generated.',
      ...(demoResetToken
        ? {
            demoNotice: 'Demo Mode Only (no SMTP server configured): use this one-time reset link.',
            demoResetToken,
          }
        : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = resetPasswordSchema.parse(req.body);
    const tokenHash = sha256Hex(parsed.token);

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError('This password reset link is invalid or has expired.', 400);
    }

    const passwordHash = await hashPassword(parsed.password);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, tokenVersion: { increment: 1 } },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await recordAuditLog({
      actorId: record.userId,
      actorRole: record.user.role,
      action: 'PASSWORD_RESET_COMPLETED',
      targetType: 'USER',
      targetId: record.userId,
      ipAddress: req.ip,
    });

    res.json({ message: 'Your password has been updated. Please sign in.' });
  } catch (err) {
    next(err);
  }
});

export default router;
