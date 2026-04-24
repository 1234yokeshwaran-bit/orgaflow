const authService = require('../services/auth.service');
const { success, created, error } = require('../utils/response');
const logger = require('../utils/logger');

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    logger.info(`User registered: ${result.user.email}`);
    return created(res, result, 'Account created successfully.');
  } catch (err) {
    logger.error('Registration error:', err.message, err.stack);
    if (err.statusCode) return error(res, err.message, err.statusCode);
    return error(res, err.message || 'Registration failed', 500);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    logger.info(`User logged in: ${result.user.email}`);
    return success(res, result, 'Login successful.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const googleAuth = async (req, res, next) => {
  try {
    const result = await authService.googleAuth(req.body.credential);
    logger.info(`Google auth: ${result.user.email}`);
    return success(res, result, 'Google authentication successful.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    return success(res, user);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

module.exports = { register, login, googleAuth, getMe };
