import { Router } from 'express';
import { prisma } from '../config/db.js';

const router = Router();

/**
 * Public Safety Map Directory:
 * Strictly returns ONLY verified service provider locations (never survivor or incident locations).
 */
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.serviceCategory.findMany({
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
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : undefined;

    const locations = await prisma.serviceLocation.findMany({
      where: {
        isVerified: true,
        ...(category && category !== 'all' ? { category: { slug: category } } : {}),
      },
      include: {
        category: true,
        organization: {
          select: { id: true, name: true, nameAm: true, approvalStatus: true, serviceAvailability: true },
        },
      },
      orderBy: { city: 'asc' },
    });

    const filtered = locations.filter((loc) => {
      if (city && city !== 'all' && loc.city.toLowerCase() !== city.toLowerCase()) {
        return false;
      }
      if (search) {
        const hay = `${loc.name} ${loc.nameAm || ''} ${loc.address} ${loc.city} ${loc.category.nameEn}`.toLowerCase();
        return hay.includes(search);
      }
      return true;
    });

    res.json({
      locations: filtered,
      safetyDisclaimer:
        'Only verified sample service providers are displayed. Survivor identities and incident locations are never shown on any map.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
