import { Router } from 'express';
import { prisma } from '../config/db.js';
import { recordAuditLog } from '../middleware/audit.js';
import { requireAuth } from '../middleware/auth.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { faydaDemoVerifySchema, updateProfileSchema } from '../validators/schemas.js';

const router = Router();
router.use(requireAuth);

router.put('/profile', async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    const userId = req.user!.id;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { preferredLanguage: parsed.preferredLanguage },
      }),
      prisma.userProfile.upsert({
        where: { userId },
        update: {
          fullName: sanitizePlainText(parsed.fullName),
          phone: parsed.phone ? sanitizePlainText(parsed.phone) : null,
          city: parsed.city ? sanitizePlainText(parsed.city) : null,
          subCity: parsed.subCity ? sanitizePlainText(parsed.subCity) : null,
        },
        create: {
          userId,
          fullName: sanitizePlainText(parsed.fullName),
          phone: parsed.phone ? sanitizePlainText(parsed.phone) : null,
          city: parsed.city ? sanitizePlainText(parsed.city) : null,
          subCity: parsed.subCity ? sanitizePlainText(parsed.subCity) : null,
        },
      }),
    ]);

    await recordAuditLog({
      actorId: userId,
      actorRole: req.user!.role,
      action: 'PROFILE_UPDATED',
      targetType: 'USER_PROFILE',
      targetId: userId,
      ipAddress: req.ip,
    });

    res.json({ message: 'Profile and preferences updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.get('/fayda-verification', async (req, res, next) => {
  try {
    const record = await prisma.identityVerification.findUnique({
      where: { userId: req.user!.id },
    });
    res.json({
      verification: record || {
        provider: 'FAYDA_DEMO',
        status: 'UNVERIFIED',
        demoReferenceCode: null,
        verifiedAt: null,
      },
      notice:
        'Simulated Fayda Verification Interface (Demo Only). Real Fayda National ID API is not connected and actual National ID numbers are never collected or stored. Verification records are isolated from support requests.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/fayda-verification/demo', async (req, res, next) => {
  try {
    const parsed = faydaDemoVerifySchema.parse(req.body);
    const userId = req.user!.id;

    const verification = await prisma.identityVerification.upsert({
      where: { userId },
      update: {
        provider: 'FAYDA_DEMO',
        demoReferenceCode: parsed.demoCode,
        status: 'VERIFIED_DEMO',
        verifiedAt: new Date(),
        notes: 'Simulated demo verification using synthetic test code.',
      },
      create: {
        userId,
        provider: 'FAYDA_DEMO',
        demoReferenceCode: parsed.demoCode,
        status: 'VERIFIED_DEMO',
        verifiedAt: new Date(),
        notes: 'Simulated demo verification using synthetic test code.',
      },
    });

    await recordAuditLog({
      actorId: userId,
      actorRole: req.user!.role,
      action: 'FAYDA_DEMO_VERIFIED',
      targetType: 'IDENTITY_VERIFICATION',
      targetId: verification.id,
      metadata: { provider: 'FAYDA_DEMO', status: 'VERIFIED_DEMO' },
      ipAddress: req.ip,
    });

    res.json({
      verification,
      message: 'Simulated Fayda demo verification completed.',
    });
  } catch (err) {
    next(err);
  }
});

router.get('/notifications', async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.patch('/notifications/:id/read', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.id },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.post('/notifications/read-all', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
