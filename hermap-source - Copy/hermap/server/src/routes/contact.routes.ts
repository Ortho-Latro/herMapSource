import { Router } from 'express';
import { prisma } from '../config/db.js';
import { authRateLimiter } from '../middleware/security.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { contactSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = contactSchema.parse(req.body);
    const created = await prisma.contactMessage.create({
      data: {
        email: parsed.email.trim().toLowerCase(),
        subject: sanitizePlainText(parsed.subject),
        message: sanitizePlainText(parsed.message),
      },
    });
    res.status(201).json({
      id: created.id,
      message: 'Thank you for contacting የእሷMAP. Your message has been received.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
