const catchAsync = require('../../utils/catchAsync');
const userService = require('./user.service');

/**
 * GET /api/users
 */
const listUsers = catchAsync(async (req, res) => {
  const result = await userService.listUsers(req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * POST /api/users
 */
const createUser = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: user,
  });
});

/**
 * GET /api/users/:id
 */
const getUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * PUT /api/users/:id
 */
const updateUser = catchAsync(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: user,
  });
});

/**
 * DELETE /api/users/:id
 */
const deleteUser = catchAsync(async (req, res) => {
  const result = await userService.deactivateUser(req.params.id);

  res.status(200).json({
    success: true,
    ...result,
  });
});

module.exports = { createUser, listUsers, getUser, updateUser, deleteUser };
