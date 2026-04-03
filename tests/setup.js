const db = require('../src/db');
const bcrypt = require('bcryptjs');

beforeAll(async () => {
  // Run migrations on test database
  await db.migrate.latest();
});

afterAll(async () => {
  // Rollback and close connection
  await db.migrate.rollback(true);
  await db.destroy();
});

// Helper: clean all tables between tests
const cleanDatabase = async () => {
  await db('financial_records').del();
  await db('users').del();
  await db('roles').del();
};

// Helper: seed roles
const seedRoles = async () => {
  const [admin, analyst, viewer] = await db('roles')
    .insert([
      { name: 'admin', description: 'Full access' },
      { name: 'analyst', description: 'Read + analytics' },
      { name: 'viewer', description: 'Summary only' },
    ])
    .returning('*');

  return { admin, analyst, viewer };
};

const createTestUser = async ({ name, email, password = 'password123', roleName = 'viewer', isActive = true }) => {
  const role = await db('roles').where({ name: roleName }).first();

  if (!role) {
    throw new Error(`Role not found for test user: ${roleName}`);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [user] = await db('users')
    .insert({
      name,
      email,
      password_hash: passwordHash,
      role_id: role.id,
      is_active: isActive,
    })
    .returning(['id', 'name', 'email', 'is_active', 'created_at']);

  return {
    ...user,
    role: role.name,
  };
};

module.exports = { cleanDatabase, seedRoles, createTestUser, db };
