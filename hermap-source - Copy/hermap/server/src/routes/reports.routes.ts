import { Router } from 'express';
import { prisma } from '../config/db.js';
import { recordAuditLog } from '../middleware/audit.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { categorizeRequestTopic } from '../services/aiAnalytics.service.js';
import { createNotification } from '../services/notification.service.js';
import { generateSupportReference } from '../utils/referenceNumber.js';
import { safeJsonParseArray, sanitizePlainText } from '../utils/sanitize.js';
import { createSupportRequestSchema, supportMessageSchema } from '../validators/schemas.js';

const router = Router();
router.use(requireAuth);

router.post('/', async (req, res, next) => {
  try {
    const parsed = createSupportRequestSchema.parse(req.body);
    const referenceNumber = generateSupportReference();
    const cleanAssists = parsed.assistanceTypes.map((a) => sanitizePlainText(a));
    const aiTopicTag = categorizeRequestTopic(parsed.category, cleanAssists);

    // If user requests zero link/no-contact anonymous mode, do not even attach userId
    const detachUser = parsed.isAnonymous && parsed.preferredContactMethod === 'NO_CONTACT_ANONYMOUS';

    const created = await prisma.supportRequest.create({
      data: {
        referenceNumber,
        userId: detachUser ? null : req.user!.id,
        isAnonymous: parsed.isAnonymous,
        category: parsed.category,
        incidentDate: parsed.incidentDate ? new Date(parsed.incidentDate) : null,
        generalLocation: parsed.generalLocation ? sanitizePlainText(parsed.generalLocation) : null,
        description: sanitizePlainText(parsed.description),
        assistanceTypes: JSON.stringify(cleanAssists),
        preferredContactMethod: parsed.preferredContactMethod,
        consentConfirmed: parsed.consentConfirmed,
        status: 'SUBMITTED',
        aiTopicTag,
      },
    });

    if (!detachUser) {
      await createNotification({
        userId: req.user!.id,
        title: 'Support Request Submitted',
        message: `Reference ${referenceNumber} was received confidentially.`,
        type: 'STATUS',
        link: `/dashboard/requests/${created.id}`,
      });
    }

    await recordAuditLog({
      actorId: detachUser ? null : req.user!.id,
      actorRole: req.user!.role,
      action: 'SUPPORT_REQUEST_SUBMITTED',
      targetType: 'SUPPORT_REQUEST',
      targetId: created.id,
      metadata: {
        referenceNumber,
        category: created.category,
        isAnonymous: created.isAnonymous,
      },
      ipAddress: req.ip,
    });

    res.status(201).json({
      request: {
        id: created.id,
        referenceNumber: created.referenceNumber,
        status: created.status,
        category: created.category,
        isAnonymous: created.isAnonymous,
        createdAt: created.createdAt,
        detachedFromAccount: detachUser,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/mine', async (req, res, next) => {
  try {
    const requests = await prisma.supportRequest.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        assignedOrg: {
          select: { id: true, name: true, nameAm: true, city: true },
        },
        _count: { select: { messages: true } },
      },
    });

    res.json({
      requests: requests.map((r) => ({
        id: r.id,
        referenceNumber: r.referenceNumber,
        isAnonymous: r.isAnonymous,
        category: r.category,
        incidentDate: r.incidentDate,
        generalLocation: r.generalLocation,
        assistanceTypes: safeJsonParseArray(r.assistanceTypes),
        preferredContactMethod: r.preferredContactMethod,
        status: r.status,
        assignedOrg: r.assignedOrg,
        messageCount: r._count.messages,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const report = await prisma.supportRequest.findUnique({
      where: { id: req.params.id },
      include: {
        assignedOrg: { select: { id: true, name: true, nameAm: true, phone: true, city: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            senderRole: true,
            body: true,
            createdAt: true,
          },
        },
      },
    });

    if (!report) {
      throw new AppError('Support request not found.', 404);
    }

    // Strict ownership check for requester view (InternalCaseNotes are NEVER included here)
    if (report.userId !== req.user!.id) {
      throw new AppError('You do not have permission to view this support request.', 403);
    }

    res.json({
      request: {
        id: report.id,
        referenceNumber: report.referenceNumber,
        isAnonymous: report.isAnonymous,
        category: report.category,
        incidentDate: report.incidentDate,
        generalLocation: report.generalLocation,
        description: report.description,
        assistanceTypes: safeJsonParseArray(report.assistanceTypes),
        preferredContactMethod: report.preferredContactMethod,
        status: report.status,
        assignedOrg: report.assignedOrg,
        messages: report.messages,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/messages', async (req, res, next) => {
  try {
    const parsed = supportMessageSchema.parse(req.body);
    const report = await prisma.supportRequest.findUnique({
      where: { id: req.params.id },
    });

    if (!report) {
      throw new AppError('Support request not found.', 404);
    }
    if (report.userId !== req.user!.id) {
      throw new AppError('You are not authorized to message on this request.', 403);
    }

    const message = await prisma.supportMessage.create({
      data: {
        requestId: report.id,
        senderId: req.user!.id,
        senderRole: 'REQUESTER',
        body: sanitizePlainText(parsed.body),
      },
      select: {
        id: true,
        senderRole: true,
        body: true,
        createdAt: true,
      },
    });

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

export default router;
