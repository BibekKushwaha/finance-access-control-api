const db = require('../../db');
const bcrypt = require('bcryptjs');
const ApiError = require('../../utils/ApiError');

/**
 * Create a user with an explicit role. Admin-only endpoint.
 */
const createUser = async ({ name, email, password, roleName, isActive = true }) => {
  const existing = await db('users').where({ email }).first();
  if (existing) {
    throw ApiError.conflict('Email is already registered');
  }

  const role = await db('roles').where({ name: roleName }).first();
  if (!role) {
    throw ApiError.badRequest(`Invalid role: ${roleName}`);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db('users').insert({
    name,
    email,
    password_hash: passwordHash,
    role_id: role.id,
    is_active: isActive,
  });

  const createdUser = await db('users')
    .join('roles', 'users.role_id', 'roles.id')
    .select(
      'users.id',
      'users.name',
      'users.email',
      'users.is_active',
      'roles.name as role',
      'users.created_at',
      'users.updated_at'
    )
    .where('users.email', email)
    .first();

  return createdUser;
};

/**
 * List all users with their roles.
 */
const listUsers = async ({ page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;

  const [users, [{ count }]] = await Promise.all([
    db('users')
      .join('roles', 'users.role_id', 'roles.id')
      .select(
        'users.id',
        'users.name',
        'users.email',
        'users.is_active',
        'roles.name as role',
        'users.created_at',
        'users.updated_at'
      )
      .orderBy('users.created_at', 'desc')
      .limit(limit)
      .offset(offset),
    db('users').count('id'),
  ]);

  return {
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(count),
      totalPages: Math.ceil(parseInt(count) / limit),
    },
  };
};

/**
 * Get a user by ID.
 */
const getUserById = async (id) => {
  const user = await db('users')
    .join('roles', 'users.role_id', 'roles.id')
    .select(
      'users.id',
      'users.name',
      'users.email',
      'users.is_active',
      'roles.name as role',
      'users.created_at',
      'users.updated_at'
    )
    .where('users.id', id)
    .first();

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

/**
 * Update user details (name, email, role, status).
 */
const updateUser = async (id, updates) => {
  const user = await db('users').where({ id }).first();
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const updateData = {};

  if (updates.name) updateData.name = updates.name;
  if (updates.email) {
    const existing = await db('users').where({ email: updates.email }).whereNot({ id }).first();
    if (existing) {
      throw ApiError.conflict('Email is already in use');
    }
    updateData.email = updates.email;
  }
  if (updates.password) {
    updateData.password_hash = await bcrypt.hash(updates.password, 12);
  }
  if (updates.roleName) {
    const role = await db('roles').where({ name: updates.roleName }).first();
    if (!role) {
      throw ApiError.badRequest(`Invalid role: ${updates.roleName}`);
    }
    updateData.role_id = role.id;
  }
  if (typeof updates.isActive === 'boolean') {
    updateData.is_active = updates.isActive;
  }

  updateData.updated_at = db.fn.now();

  await db('users').where({ id }).update(updateData);

  return getUserById(id);
};

/**
 * Deactivate a user (soft disable).
 */
const deactivateUser = async (id) => {
  const user = await db('users').where({ id }).first();
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await db('users').where({ id }).update({
    is_active: false,
    updated_at: db.fn.now(),
  });

  return { message: 'User deactivated successfully' };
};

module.exports = { createUser, listUsers, getUserById, updateUser, deactivateUser };
