const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate, createTaskSchema, updateTaskSchema } = require('../validators/task.validator');

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks/stats - Dashboard stats
router.get('/stats', taskController.getStats);

// GET /api/tasks - List tasks (filtered by role)
router.get('/', taskController.getTasks);

// GET /api/tasks/:id - Get single task
router.get('/:id', taskController.getTaskById);

// POST /api/tasks - Create task (Admin, Manager)
router.post('/', authorizeRoles(['ADMIN', 'MANAGER']), validate(createTaskSchema), taskController.createTask);

// PUT /api/tasks/:id - Update task
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);

// DELETE /api/tasks/:id - Delete task (Admin, Manager)
router.delete('/:id', authorizeRoles(['ADMIN', 'MANAGER']), taskController.deleteTask);

module.exports = router;
