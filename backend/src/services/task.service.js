const { PrismaClient } = require('@prisma/client');
const { logAction } = require('./audit.service');

const prisma = new PrismaClient();

/**
 * Create a new task
 */
const createTask = async (data, user) => {
  // If assigning to another user, verify they belong to same org
  if (data.assignedUserId) {
    const assignee = await prisma.user.findFirst({
      where: { id: data.assignedUserId, organizationId: user.organizationId },
    });
    if (!assignee) {
      throw Object.assign(new Error('Assigned user not found in your organization.'), { statusCode: 400 });
    }
  }

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      status: data.status || 'PENDING',
      priority: data.priority || 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assignedUserId: data.assignedUserId || null,
      createdById: user.id,
      organizationId: user.organizationId,
    },
    include: {
      assignedUser: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  await logAction({
    action: 'TASK_CREATED',
    entity: 'task',
    entityId: task.id,
    details: { title: task.title, priority: task.priority },
    userId: user.id,
    organizationId: user.organizationId,
  });

  return task;
};

/**
 * Get tasks with role-based filtering and pagination
 */
const getTasks = async (user, query = {}) => {
  const { page = 1, limit = 20, status, priority, assignedUserId, search } = query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = { organizationId: user.organizationId };

  // Role-based filtering
  if (user.role === 'MEMBER') {
    where.assignedUserId = user.id;
  }

  // Filters
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignedUserId) where.assignedUserId = assignedUserId;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        assignedUser: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

/**
 * Get single task by ID
 */
const getTaskById = async (taskId, user) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, organizationId: user.organizationId },
    include: {
      assignedUser: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  if (!task) {
    throw Object.assign(new Error('Task not found.'), { statusCode: 404 });
  }

  // Members can only see their own tasks
  if (user.role === 'MEMBER' && task.assignedUserId !== user.id && task.createdById !== user.id) {
    throw Object.assign(new Error('Access denied.'), { statusCode: 403 });
  }

  return task;
};

/**
 * Update a task
 */
const updateTask = async (taskId, data, user) => {
  const existingTask = await getTaskById(taskId, user);

  // Members can only update their own assigned tasks
  if (user.role === 'MEMBER' && existingTask.assignedUserId !== user.id) {
    throw Object.assign(new Error('You can only update tasks assigned to you.'), { statusCode: 403 });
  }

  // Validate assignee belongs to org
  if (data.assignedUserId) {
    const assignee = await prisma.user.findFirst({
      where: { id: data.assignedUserId, organizationId: user.organizationId },
    });
    if (!assignee) {
      throw Object.assign(new Error('Assigned user not found in your organization.'), { statusCode: 400 });
    }
  }

  const updateData = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (data.assignedUserId !== undefined) updateData.assignedUserId = data.assignedUserId;

  const task = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
    include: {
      assignedUser: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  await logAction({
    action: 'TASK_UPDATED',
    entity: 'task',
    entityId: task.id,
    details: { changes: data },
    userId: user.id,
    organizationId: user.organizationId,
  });

  return task;
};

/**
 * Delete a task
 */
const deleteTask = async (taskId, user) => {
  const task = await getTaskById(taskId, user);

  // Only Admin and Manager can delete, or the creator
  if (user.role === 'MEMBER' && task.createdById !== user.id) {
    throw Object.assign(new Error('You do not have permission to delete this task.'), { statusCode: 403 });
  }

  await prisma.task.delete({ where: { id: taskId } });

  await logAction({
    action: 'TASK_DELETED',
    entity: 'task',
    entityId: taskId,
    details: { title: task.title },
    userId: user.id,
    organizationId: user.organizationId,
  });

  return task;
};

/**
 * Get task statistics for dashboard
 */
const getTaskStats = async (user) => {
  const where = { organizationId: user.organizationId };
  if (user.role === 'MEMBER') {
    where.assignedUserId = user.id;
  }

  const [total, completed, pending, inProgress] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'COMPLETED' } }),
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'IN_PROGRESS' } }),
  ]);

  // Weekly completion data for chart
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const weeklyCompleted = await prisma.task.findMany({
    where: {
      ...where,
      status: 'COMPLETED',
      updatedAt: { gte: weekAgo },
    },
    select: { updatedAt: true },
  });

  const chartData = days.map((day, i) => {
    const dayDate = new Date(weekAgo.getTime() + (i + 1) * 24 * 60 * 60 * 1000);
    const count = weeklyCompleted.filter((t) => {
      const taskDay = new Date(t.updatedAt);
      return taskDay.toDateString() === dayDate.toDateString();
    }).length;
    return { day, completed: count };
  });

  return { total, completed, pending, inProgress, chartData };
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getTaskStats };
