const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Log an action to the audit log
 */
const logAction = async ({ action, entity, entityId, details, userId, organizationId }) => {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        details,
        userId,
        organizationId,
      },
    });
  } catch (err) {
    // Don't let audit logging failures break the main flow
    console.error('Audit log error:', err.message);
  }
};

/**
 * Get paginated audit logs for an organization
 */
const getLogs = async (organizationId, { page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where: { organizationId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where: { organizationId } }),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = { logAction, getLogs };
