const express = require('express');
const router = express.Router();
const logController = require('../controllers/log.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// All log routes require Admin
router.use(authMiddleware);
router.use(authorizeRoles(['ADMIN']));

// GET /api/logs - Get audit logs
router.get('/', logController.getLogs);

module.exports = router;
