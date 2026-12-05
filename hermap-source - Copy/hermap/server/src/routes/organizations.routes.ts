import { Router } from 'express';
import { prisma } from '../config/db.js';
import { recordAuditLog } from '../middleware/audit.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireApprovedOrganization, requireRoles } from '../middleware/rbac.js';
import { createNotification } from '../services/notification.service.js';
import { safeJsonParseArray, sanitizePlainText } from '../utils/sanitize.js';
import {
  assignStaffSchema,
  internalCaseNoteSchema,
  supportMessageSchema,
  updateRequestStatusSchema,
} from '../validators/schemas.js';

const router = Router();
router.use(requireAuth, requireRoles('SUPPORT_ORG', 'ORG_STAFF', 'ADMIN'));

router.get('/me', async (req, res, next) => {
  try {
    if (!req.user!.organizationId) {
      throw new AppError('No organization linked to this account.', 404);
    }

    const organization = await prisma.organization.findUnique({
      where: { id: req.user!.organizationId },
      include: {
        staff: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                role: true,
                profile: { select: { fullName: true } },
              },
            },
          },
        },
      },
    });

    if (!organization) throw new AppError('Organization not found.', 404);

    res.json({
      organization: {
        ...organization,
        serviceCategories: safeJsonParseArray(organization.serviceCategories),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/me/availability', async (req, res, next) => {
  try {
    if (!req.user!.organizationId) {
      throw new AppError('No organization linked to this account.', 404);
    }
    const { serviceAvailability, description, phone } = req.body as {
      serviceAvailability?: string;
      description?: string;
      phone?: string;
    };

    const allowed = new Set(['ACCEPTING', 'LIMITED', 'PAUSED']);
    if (serviceAvailability && !allowed.has(serviceAvailability)) {
      throw new AppError('Invalid availability status.', 400);
    }

    const updated = await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: {
        ...(serviceAvailability ? { serviceAvailability } : {}),
        ...(description ? { description: sanitizePlainText(description) } : {}),
        ...(phone ? { phone: sanitizePlainText(phone) } : {}),
      },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ORG_AVAILABILITY_UPDATED',
      targetType: 'ORGANIZATION',
      targetId: updated.id,
      metadata: { serviceAvailability: updated.serviceAvailability },
      ipAddress: req.ip,
    });

    res.json({ organization: updated });
  } catch (err) {
    next(err);
  }
});

// Approved Organization Guard for all sensitive case operations
router.get('/stats', requireApprovedOrganization, async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId!;
    const requests = await prisma.supportRequest.findMany({
      where: { assignedOrgId: orgId },
      select: { status: true, category: true },
    });

    const byStatus: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    for (const r of requests) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byCategory[r.category] = (byCategory[r.category] || 0) + 1;
    }

    res.json({
      totalAssigned: requests.length,
      byStatus,
      byCategory,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/requests', requireApprovedOrganization, async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId!;
    const requests = await prisma.supportRequest.findMany({
      where: { assignedOrgId: orgId },
      orderBy: { updatedAt: 'desc' },
      include: {
        assignedStaff: {
          select: { id: true, profile: { select: { fullName: true } } },
        },
        _count: { select: { messages: true, internalNotes: true } },
      },
    });

    res.json({
      requests: requests.map((r) => ({
        id: r.id,
        referenceNumber: r.referenceNumber,
        isAnonymous: r.isAnonymous,
        category: r.category,
        generalLocation: r.generalLocation,
        assistanceTypes: safeJsonParseArray(r.assistanceTypes),
        preferredContactMethod: r.preferredContactMethod,
        status: r.status,
        assignedStaff: r.assignedStaff
          ? { id: r.assignedStaff.id, fullName: r.assignedStaff.profile?.fullName || 'Staff' }
          : null,
        messageCount: r._count.messages,
        noteCount: r._count.internalNotes,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/requests/:id', requireApprovedOrganization, async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId!;
    const request = await prisma.supportRequest.findUnique({
      where: { id: req.params.id as string },
      include: {
        user: {
          select: {
            email: true,
            profile: { select: { fullName: true, phone: true } },
          },
        },
        assignedStaff: {
          select: { id: true, profile: { select: { fullName: true } } },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          select: { id: true, senderRole: true, body: true, createdAt: true },
        },
        internalNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: { select: { id: true, profile: { select: { fullName: true } } } },
          },
        },
      },
    });

    if (!request || request.assignedOrgId !== orgId) {
      throw new AppError('Support request not found or not assigned to your organization.', 404);
    }

    // Strict identity & consented contact protection
    const consentedContact = request.isAnonymous
      ? { label: 'Anonymous Requester', contactValue: 'In-app secure thread only' }
      : {
          label: request.user?.profile?.fullName || 'Verified User',
          contactValue:
            request.preferredContactMethod === 'PHONE'
              ? request.user?.profile?.phone || 'Phone not provided'
              : request.preferredContactMethod === 'EMAIL'
                ? request.user?.email || 'Email not provided'
                : 'In-app secure thread only',
        };

    res.json({
      request: {
        id: request.id,
        referenceNumber: request.referenceNumber,
        isAnonymous: request.isAnonymous,
        category: request.category,
        incidentDate: request.incidentDate,
        generalLocation: request.generalLocation,
        description: request.description,
        assistanceTypes: safeJsonParseArray(request.assistanceTypes),
        preferredContactMethod: request.preferredContactMethod,
        consentedContact,
        status: request.status,
        assignedStaff: request.assignedStaff
          ? { id: request.assignedStaff.id, fullName: request.assignedStaff.profile?.fullName || 'Staff' }
          : null,
        messages: request.messages,
        internalNotes: request.internalNotes.map((n) => ({
          id: n.id,
          note: n.note,
          authorName: n.author.profile?.fullName || 'Staff Member',
          createdAt: n.createdAt,
        })),
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/requests/:id/status', requireApprovedOrganization, async (req, res, next) => {
  try {
    const parsed = updateRequestStatusSchema.parse(req.body);
    const orgId = req.user!.organizationId!;

    const existing = await prisma.supportRequest.findUnique({ where: { id: req.params.id as string } });
    if (!existing || existing.assignedOrgId !== orgId) {
      throw new AppError('Support request not found or not assigned to your organization.', 404);
    }

    const updated = await prisma.supportRequest.update({
      where: { id: existing.id },
      data: { status: parsed.status },
    });

    if (existing.userId) {
      await createNotification({
        userId: existing.userId,
        title: 'Support Request Updated',
        message: `Your request ${existing.referenceNumber} status is now ${parsed.status.replace(/_/g, ' ')}.`,
        type: 'STATUS',
        link: `/dashboard/requests/${existing.id}`,
      });
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ORG_UPDATED_REQUEST_STATUS',
      targetType: 'SUPPORT_REQUEST',
      targetId: existing.id,
      metadata: { status: parsed.status },
      ipAddress: req.ip,
    });

    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/requests/:id/staff', requireApprovedOrganization, async (req, res, next) => {
  try {
    const parsed = assignStaffSchema.parse(req.body);
    const orgId = req.user!.organizationId!;

    const existing = await prisma.supportRequest.findUnique({ where: { id: req.params.id as string } });
    if (!existing || existing.assignedOrgId !== orgId) {
      throw new AppError('Support request not found or not assigned to your organization.', 404);
    }

    const staffMember = await prisma.organizationStaff.findFirst({
      where: { organizationId: orgId, userId: parsed.staffUserId },
    });
    if (!staffMember) {
      throw new AppError('Selected staff member does not belong to your organization.', 400);
    }

    const updated = await prisma.supportRequest.update({
      where: { id: existing.id },
      data: { assignedStaffId: parsed.staffUserId },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ORG_ASSIGNED_STAFF',
      targetType: 'SUPPORT_REQUEST',
      targetId: existing.id,
      metadata: { assignedStaffId: parsed.staffUserId },
      ipAddress: req.ip,
    });

    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/requests/:id/notes', requireApprovedOrganization, async (req, res, next) => {
  try {
    const parsed = internalCaseNoteSchema.parse(req.body);
    const orgId = req.user!.organizationId!;

    const existing = await prisma.supportRequest.findUnique({ where: { id: req.params.id as string } });
    if (!existing || existing.assignedOrgId !== orgId) {
      throw new AppError('Support request not found or not assigned to your organization.', 404);
    }

    const created = await prisma.internalCaseNote.create({
      data: {
        requestId: existing.id,
        authorId: req.user!.id,
        note: sanitizePlainText(parsed.note),
      },
      include: { author: { select: { profile: { select: { fullName: true } } } } },
    });

    res.status(201).json({
      note: {
        id: created.id,
        note: created.note,
        authorName: created.author.profile?.fullName || 'Staff Member',
        createdAt: created.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/requests/:id/messages', requireApprovedOrganization, async (req, res, next) => {
  try {
    const parsed = supportMessageSchema.parse(req.body);
    const orgId = req.user!.organizationId!;

    const existing = await prisma.supportRequest.findUnique({ where: { id: req.params.id as string } });
    if (!existing || existing.assignedOrgId !== orgId) {
      throw new AppError('Support request not found or not assigned to your organization.', 404);
    }

    if (existing.preferredContactMethod === 'NO_CONTACT_ANONYMOUS') {
      throw new AppError('Requester opted for no direct follow-up contact on this anonymous submission.', 400);
    }

    const created = await prisma.supportMessage.create({
      data: {
        requestId: existing.id,
        senderId: req.user!.id,
        senderRole: req.user!.role,
        body: sanitizePlainText(parsed.body),
      },
      select: { id: true, senderRole: true, body: true, createdAt: true },
    });

    if (existing.userId) {
      await createNotification({
        userId: existing.userId,
        title: 'New Support Message',
        message: `Your assigned support team replied on request ${existing.referenceNumber}.`,
        type: 'INFO',
        link: `/dashboard/requests/${existing.id}`,
      });
    }

    res.status(201).json({ message: created });
  } catch (err) {
    next(err);
  }
});

export default router;
