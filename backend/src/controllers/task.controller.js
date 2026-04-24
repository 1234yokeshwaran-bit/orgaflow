const taskService = require('../services/task.service');
const { success, created, paginated, error } = require('../utils/response');

const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user);
    return created(res, task, 'Task created successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { tasks, pagination } = await taskService.getTasks(req.user, req.query);
    return paginated(res, tasks, pagination);
  } catch (err) {
    next(err);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user);
    return success(res, task);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body, req.user);
    return success(res, task, 'Task updated successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user);
    return success(res, null, 'Task deleted successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await taskService.getTaskStats(req.user);
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getStats };
