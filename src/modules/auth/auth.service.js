const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const db = require('../../db');
const ApiError = require('../../utils/ApiError');

/**
 * Register a new user.
 */
const register = async ({ name, email, password }) => {
  // Check if email already exists
  const existing = await db('users').where({ email }).first();
  if (existing) {
    throw ApiError.conflict('Email is already registered');
  }

  // Public registration always creates a least-privilege viewer account.
  const role = await db('roles').where({ name: 'viewer' }).first();
  if (!role) {
    throw ApiError.internal('Viewer role is not configured');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [user] = await db('users')
    .insert({
      name,
      email,
      password_hash: passwordHash,
      role_id: role.id,
    })
    .returning(['id', 'name', 'email', 'is_active', 'created_at']);

  return {
    ...user,
    role: role.name,
  };
};

/**
 * Login user and return JWT.
 */
const login = async ({ email, password }) => {
  const user = await db('users')
    .join('roles', 'users.role_id', 'roles.id')
    .select('users.*', 'roles.name as role')
    .where('users.email', email)
    .first();

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.is_active) {
    throw ApiError.forbidden('Account has been deactivated');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

module.exports = { register, login };
