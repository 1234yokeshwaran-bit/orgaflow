const { PrismaClient } = require('@prisma/client');
const { logAction } = require('./audit.service');

const prisma = new PrismaClient();

/**
 * Get team members for the organization
 */
const getTeamMembers = async (organizationId, query = {}) => {
  const { page = 1, limit = 20, search, role } = query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = { organizationId };
  if (role) where.role = role;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [members, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.user.count({ where }),
  ]);

  return {
    members,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

/**
 * Get team stats (role counts)
 */
const getTeamStats = async (organizationId) => {
  const [admins, managers, members, org] = await Promise.all([
    prisma.user.count({ where: { organizationId, role: 'ADMIN' } }),
    prisma.user.count({ where: { organizationId, role: 'MANAGER' } }),
    prisma.user.count({ where: { organizationId, role: 'MEMBER' } }),
    prisma.organization.findUnique({ where: { id: organizationId }, select: { name: true } }),
  ]);

  return { admins, managers, members, organizationName: org?.name };
};

/**
 * Invite a new member to the organization
 */
const inviteMember = async (data, inviter) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw Object.assign(new Error('User with this email already exists.'), { statusCode: 409 });
  }

  const bcrypt = require('bcryptjs');
  const tempPassword = await bcrypt.hash('changeme123', 12);

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: tempPassword,
      role: data.role || 'MEMBER',
      organizationId: inviter.organizationId,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
    },
  });

  await logAction({
    action: 'MEMBER_INVITED',
    entity: 'user',
    entityId: user.id,
    details: { email: user.email, role: user.role },
    userId: inviter.id,
    organizationId: inviter.organizationId,
  });

  return user;
};

/**
 * Update a member's role
 */
const updateMemberRole = async (memberId, role, admin) => {
  const member = await prisma.user.findFirst({
    where: { id: memberId, organizationId: admin.organizationId },
  });

  if (!member) {
    throw Object.assign(new Error('Member not found in your organization.'), { statusCode: 404 });
  }

  if (member.id === admin.id) {
    throw Object.assign(new Error('You cannot change your own role.'), { statusCode: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: memberId },
    data: { role },
    select: { id: true, firstName: true, lastName: true, email: true, role: true, status: true },
  });

  await logAction({
    action: 'ROLE_CHANGED',
    entity: 'user',
    entityId: memberId,
    details: { oldRole: member.role, newRole: role },
    userId: admin.id,
    organizationId: admin.organizationId,
  });

  return updated;
};

/**
 * Update member status (activate/deactivate)
 */
const updateMemberStatus = async (memberId, status, admin) => {
  const member = await prisma.user.findFirst({
    where: { id: memberId, organizationId: admin.organizationId },
  });

  if (!member) {
    throw Object.assign(new Error('Member not found in your organization.'), { statusCode: 404 });
  }

  if (member.id === admin.id) {
    throw Object.assign(new Error('You cannot change your own status.'), { statusCode: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: memberId },
    data: { status },
    select: { id: true, firstName: true, lastName: true, email: true, role: true, status: true },
  });

  await logAction({
    action: 'STATUS_CHANGED',
    entity: 'user',
    entityId: memberId,
    details: { oldStatus: member.status, newStatus: status },
    userId: admin.id,
    organizationId: admin.organizationId,
  });

  return updated;
};

module.exports = { getTeamMembers, getTeamStats, inviteMember, updateMemberRole, updateMemberStatus };
