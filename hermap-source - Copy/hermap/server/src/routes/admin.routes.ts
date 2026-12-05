import { Router } from 'express';
import { prisma } from '../config/db.js';
import { recordAuditLog } from '../middleware/audit.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireRoles } from '../middleware/rbac.js';
import { createNotification } from '../services/notification.service.js';
import { safeJsonParseArray, sanitizePlainText } from '../utils/sanitize.js';
import { assignRequestSchema, educationalResourceSchema } from '../validators/schemas.js';

const router = Router();
router.use(requireAuth, requireRoles('ADMIN'));

router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalOrganizations,
      pendingOrganizations,
      totalRequests,
      pendingRequests,
      pendingBusinesses,
      totalResources,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.organization.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.supportRequest.count(),
      prisma.supportRequest.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
      prisma.business.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.educationalResource.count(),
    ]);

    res.json({
      overview: {
        totalUsers,
        totalOrganizations,
        pendingOrganizations,
        totalRequests,
        pendingRequests,
        pendingBusinesses,
        totalResources,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Organizations management
router.get('/organizations', async (_req, res, next) => {
  try {
    const organizations = await prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { staff: true, assignedRequests: true } } },
    });
    res.json({
      organizations: organizations.map((o) => ({
        ...o,
        serviceCategories: safeJsonParseArray(o.serviceCategories),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/organizations/:id/approval', async (req, res, next) => {
  try {
    const { approvalStatus } = req.body as { approvalStatus?: string };
    if (!approvalStatus || !['APPROVED', 'REJECTED', 'SUSPENDED', 'PENDING'].includes(approvalStatus)) {
      throw new AppError('Invalid approval status.', 400);
    }

    const updated = await prisma.organization.update({
      where: { id: req.params.id },
      data: { approvalStatus },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_ORG_APPROVAL_UPDATED',
      targetType: 'ORGANIZATION',
      targetId: updated.id,
      metadata: { approvalStatus },
      ipAddress: req.ip,
    });

    res.json({ organization: updated });
  } catch (err) {
    next(err);
  }
});

// Support requests triage queue (identity-protected)
router.get('/requests', async (_req, res, next) => {
  try {
    const requests = await prisma.supportRequest.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        referenceNumber: true,
        isAnonymous: true,
        category: true,
        generalLocation: true,
        assistanceTypes: true,
        preferredContactMethod: true,
        status: true,
        assignedOrgId: true,
        aiTopicTag: true,
        createdAt: true,
        assignedOrg: { select: { id: true, name: true } },
      },
    });

    res.json({
      requests: requests.map((r) => ({
        ...r,
        assistanceTypes: safeJsonParseArray(r.assistanceTypes),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/requests/:id/assign', async (req, res, next) => {
  try {
    const parsed = assignRequestSchema.parse(req.body);
    const org = await prisma.organization.findUnique({ where: { id: parsed.organizationId } });
    if (!org || org.approvalStatus !== 'APPROVED') {
      throw new AppError('Target organization must be approved before assigning support requests.', 400);
    }

    const existing = await prisma.supportRequest.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Support request not found.', 404);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.supportAssignment.create({
        data: {
          requestId: existing.id,
          organizationId: org.id,
          assignedById: req.user!.id,
          notes: parsed.notes ? sanitizePlainText(parsed.notes) : null,
        },
      });
      return tx.supportRequest.update({
        where: { id: existing.id },
        data: { assignedOrgId: org.id, status: 'ASSIGNED' },
      });
    });

    if (existing.userId) {
      await createNotification({
        userId: existing.userId,
        title: 'Support Request Assigned',
        message: `Your request ${existing.referenceNumber} has been assigned to ${org.name}.`,
        type: 'ASSIGNMENT',
        link: `/dashboard/requests/${existing.id}`,
      });
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_ASSIGNED_SUPPORT_REQUEST',
      targetType: 'SUPPORT_REQUEST',
      targetId: existing.id,
      metadata: { organizationId: org.id },
      ipAddress: req.ip,
    });

    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

// Businesses management & approval
router.get('/businesses', async (_req, res, next) => {
  try {
    const businesses = await prisma.business.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        promotions: true,
        owner: { select: { email: true, profile: { select: { fullName: true } } } },
      },
    });
    res.json({ businesses });
  } catch (err) {
    next(err);
  }
});

router.patch('/businesses/:id/approval', async (req, res, next) => {
  try {
    const { approvalStatus } = req.body as { approvalStatus?: string };
    if (!approvalStatus || !['APPROVED', 'REJECTED', 'PENDING'].includes(approvalStatus)) {
      throw new AppError('Invalid business approval status.', 400);
    }

    const updated = await prisma.business.update({
      where: { id: req.params.id },
      data: { approvalStatus },
    });

    await createNotification({
      userId: updated.ownerId,
      title: 'Marketplace Listing Review',
      message: `Your business "${updated.name}" status is now ${approvalStatus}.`,
      type: 'APPROVAL',
      link: '/dashboard/marketplace',
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_BUSINESS_APPROVAL_UPDATED',
      targetType: 'BUSINESS',
      targetId: updated.id,
      metadata: { approvalStatus },
      ipAddress: req.ip,
    });

    res.json({ business: updated });
  } catch (err) {
    next(err);
  }
});

// Educational resources CRUD
router.get('/resources', async (_req, res, next) => {
  try {
    const resources = await prisma.educationalResource.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ resources });
  } catch (err) {
    next(err);
  }
});

router.post('/resources', async (req, res, next) => {
  try {
    const parsed = educationalResourceSchema.parse(req.body);
    const slug = `${parsed.titleEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48)}-${Date.now().toString(36)}`;

    const created = await prisma.educationalResource.create({
      data: {
        slug,
        type: parsed.type,
        category: parsed.category,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleAm: sanitizePlainText(parsed.titleAm),
        summaryEn: sanitizePlainText(parsed.summaryEn),
        summaryAm: sanitizePlainText(parsed.summaryAm),
        contentEn: sanitizePlainText(parsed.contentEn),
        contentAm: sanitizePlainText(parsed.contentAm),
        videoUrl: parsed.videoUrl || null,
        readMinutes: parsed.readMinutes,
        isPublished: parsed.isPublished,
        authorId: req.user!.id,
      },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_CREATED_RESOURCE',
      targetType: 'EDUCATIONAL_RESOURCE',
      targetId: created.id,
      ipAddress: req.ip,
    });

    res.status(201).json({ resource: created });
  } catch (err) {
    next(err);
  }
});

router.put('/resources/:id', async (req, res, next) => {
  try {
    const parsed = educationalResourceSchema.parse(req.body);
    const updated = await prisma.educationalResource.update({
      where: { id: req.params.id },
      data: {
        type: parsed.type,
        category: parsed.category,
        titleEn: sanitizePlainText(parsed.titleEn),
        titleAm: sanitizePlainText(parsed.titleAm),
        summaryEn: sanitizePlainText(parsed.summaryEn),
        summaryAm: sanitizePlainText(parsed.summaryAm),
        contentEn: sanitizePlainText(parsed.contentEn),
        contentAm: sanitizePlainText(parsed.contentAm),
        videoUrl: parsed.videoUrl || null,
        readMinutes: parsed.readMinutes,
        isPublished: parsed.isPublished,
      },
    });
    res.json({ resource: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/resources/:id', async (req, res, next) => {
  try {
    await prisma.educationalResource.delete({ where: { id: req.params.id } });
    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_DELETED_RESOURCE',
      targetType: 'EDUCATIONAL_RESOURCE',
      targetId: req.params.id,
      ipAddress: req.ip,
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// User management
router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        preferredLanguage: true,
        isActive: true,
        createdAt: true,
        profile: { select: { fullName: true, city: true } },
        verification: { select: { status: true } },
      },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const { role, isActive } = req.body as { role?: string; isActive?: boolean };
    if (req.params.id === req.user!.id && isActive === false) {
      throw new AppError('Administrators cannot deactivate their own active session account.', 400);
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(role && ['GENERAL_USER', 'SUPPORT_ORG', 'ORG_STAFF', 'ADMIN'].includes(role) ? { role } : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
      },
      select: { id: true, email: true, role: true, isActive: true },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_UPDATED_USER',
      targetType: 'USER',
      targetId: updated.id,
      metadata: { role: updated.role, isActive: updated.isActive },
      ipAddress: req.ip,
    });

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

// Audit logs
router.get('/audit-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        actor: { select: { email: true, role: true } },
      },
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

// Platform config
router.get('/config', async (_req, res, next) => {
  try {
    const configs = await prisma.platformConfig.findMany({ orderBy: { key: 'asc' } });
    res.json({ configs });
  } catch (err) {
    next(err);
  }
});

router.put('/config', async (req, res, next) => {
  try {
    const { key, value } = req.body as { key?: string; value?: string };
    if (!key || typeof value !== 'string') {
      throw new AppError('Valid key and string value required.', 400);
    }

    const updated = await prisma.platformConfig.upsert({
      where: { key: sanitizePlainText(key) },
      update: { value: sanitizePlainText(value) },
      create: { key: sanitizePlainText(key), value: sanitizePlainText(value) },
    });

    await recordAuditLog({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      action: 'ADMIN_UPDATED_CONFIG',
      targetType: 'PLATFORM_CONFIG',
      targetId: updated.key,
      ipAddress: req.ip,
    });

    res.json({ config: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
