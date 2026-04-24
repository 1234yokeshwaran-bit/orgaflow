const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validate, registerSchema, loginSchema, googleAuthSchema } = require('../validators/auth.validator');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/register
router.post('/register', authLimiter, validate(registerSchema), authController.register);

// POST /api/auth/login
router.post('/login', authLimiter, validate(loginSchema), authController.login);

// POST /api/auth/google
router.post('/google', authLimiter, validate(googleAuthSchema), authController.googleAuth);

// GET /api/auth/me
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
