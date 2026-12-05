import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRoles } from '../middleware/rbac.js';
import { generateAggregatedAIAnalytics } from '../services/aiAnalytics.service.js';

const router = Router();
router.use(requireAuth, requireRoles('ADMIN'));

router.get('/', async (_req, res, next) => {
  try {
    const analytics = await generateAggregatedAIAnalytics();
    res.json(analytics);
  } catch (err) {
    next(err);
  }
});

export default router;
