const express = require('express');
const router = express.Router();
const teamController = require('../controllers/team.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// All team routes require authentication
router.use(authMiddleware);

// GET /api/team - List team members (Admin, Manager)
router.get('/', authorizeRoles(['ADMIN', 'MANAGER']), teamController.getTeamMembers);

// GET /api/team/stats - Team stats
router.get('/stats', authorizeRoles(['ADMIN', 'MANAGER']), teamController.getTeamStats);

// POST /api/team/invite - Invite a member (Admin only)
router.post('/invite', authorizeRoles(['ADMIN']), teamController.inviteMember);

// PUT /api/team/:id/role - Update member role (Admin only)
router.put('/:id/role', authorizeRoles(['ADMIN']), teamController.updateMemberRole);

// PUT /api/team/:id/status - Update member status (Admin only)
router.put('/:id/status', authorizeRoles(['ADMIN']), teamController.updateMemberStatus);

module.exports = router;
