import { Router } from 'express';
import { prisma } from '../config/db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : undefined;

    const resources = await prisma.educationalResource.findMany({
      where: {
        isPublished: true,
        ...(category && category !== 'ALL' ? { category } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    const filtered = resources.filter((item) => {
      if (!search) return true;
      const hay = `${item.titleEn} ${item.titleAm} ${item.summaryEn} ${item.summaryAm} ${item.category}`.toLowerCase();
      return hay.includes(search);
    });

    res.json({ resources: filtered });
  } catch (err) {
    next(err);
  }
});

export default router;
