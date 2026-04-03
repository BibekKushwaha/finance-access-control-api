const catchAsync = require('../../utils/catchAsync');
const authService = require('./auth.service');

/**
 * POST /api/auth/register
 */
const register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: user,
  });
});

/**
 * POST /api/auth/login
 */
const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
});

/**
 * GET /api/auth/me
 */
const getMe = catchAsync(async (req, res) => {
  // req.user is already populated by the auth middleware
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

module.exports = { register, login, getMe };
