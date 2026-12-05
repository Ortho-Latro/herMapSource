import { Router } from 'express';
import { prisma } from '../config/db.js';
import { recordAuditLog } from '../middleware/audit.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { createBusinessSchema } from '../validators/schemas.js';

const router = Router();

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.businessCategory.findMany({
      orderBy: { nameEn: 'asc' },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : undefined;

    const businesses = await prisma.business.findMany({
      where: {
        approvalStatus: 'APPROVED',
        ...(category && category !== 'all' ? { category: { slug: category } } : {}),
      },
      include: {
        category: true,
        promotions: {
          where: { isActive: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const filtered = businesses.filter((b) => {
      if (!search) return true;
      const hay = `${b.name} ${b.nameAm || ''} ${b.description} ${b.city} ${b.category.nameEn}`.toLowerCase();
      return hay.includes(search);
    });

    res.json({
      businesses: filtered,
      discountNotice:
        'Promotions and discounts listed by participating businesses are open to all eligible customers. Online payment is not enabled.',
    });
  } catch (err) {
    next(err);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const businesses = await prisma.business.findMany({
      where: { ownerId: req.user!.id },
      include: { category: true, promotions: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ businesses });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createBusinessSchema.parse(req.body);
    const category = await prisma.businessCategory.findUnique({
      where: { slug: parsed.categorySlug },
    });
    if (!category) {
      throw new AppError('Invalid business category selected.', 400);
    }

    const created = await prisma.business.create({
      data: {
        ownerId: req.user!.id,
        categoryId: category.id,
        name: sanitizePlainText(parsed.name),
        nameAm: parsed.nameAm ? sanitizePlainText(parsed.nameAm) : null,
        description: sanitizePlainText(parsed.description),
        descriptionAm: parsed.descriptionAm ? sanitizePlainText(parsed.descriptionAm) : null,
        location: sanitizePlainText(parsed.location),
        city: sanitizePlainText(parsed.city),
        phone: sanitizePlainText(parsed.phone),
        email: parsed.email ? parsed.email.trim().toLowerCase() : null,
        website: parsed.website || null,
        imageUrl: parsed.imageUrl || null,
        approvalStatus: 'PENDING',
        ...(parsed.promotionTitle && parsed.promotionDiscount
          ? {
              promotions: {
                create: {
                  title: sanitizePlainText(parsed.promotionTitle),
                  discountText: sanitizePlainText(parsed.promotionDiscount),
                  description: sanitizePlainText(
                    parsed.promotionDescription || 'Special community promotion',
                  ),
                  eligibleAudienceNote: 'Open to all eligible customers',
                  isActive: true,
                },
              },
            }
          : {}),
      },
      include: { category: true, promotions: true },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'BUSINESS_SUBMITTED_FOR_APPROVAL',
      targetType: 'BUSINESS',
      targetId: created.id,
      ipAddress: req.ip,
    });

    res.status(201).json({
      business: created,
      message: 'Your business listing has been submitted for administrator review.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
