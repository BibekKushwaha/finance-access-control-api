const request = require('supertest');
const app = require('../src/index');
const { cleanDatabase, seedRoles, createTestUser } = require('./setup');

describe('Users Module', () => {
  let roles;
  let adminToken;
  let analystToken;

  beforeEach(async () => {
    await cleanDatabase();
    roles = await seedRoles();

    await createTestUser({
      name: 'Admin',
      email: 'admin@test.com',
      password: 'password123',
      roleName: 'admin',
    });
    await createTestUser({
      name: 'Analyst',
      email: 'analyst@test.com',
      password: 'password123',
      roleName: 'analyst',
    });

    const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'password123' });
    adminToken = adminRes.body.data.token;

    const analystRes = await request(app).post('/api/auth/login').send({ email: 'analyst@test.com', password: 'password123' });
    analystToken = analystRes.body.data.token;
  });

  describe('POST /api/users', () => {
    it('should allow admin to create an analyst user', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Analyst',
          email: 'new-analyst@test.com',
          password: 'password123',
          roleName: 'analyst',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.email).toBe('new-analyst@test.com');
      expect(res.body.data.role).toBe('analyst');
    });

    it('should deny analyst from creating users', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          name: 'Blocked User',
          email: 'blocked@test.com',
          password: 'password123',
          roleName: 'viewer',
        });

      expect(res.status).toBe(403);
    });
  });

  // ── List Users ─────────────────────────────────────────────────────

  describe('GET /api/users', () => {
    it('should list users for admin', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.users.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should deny access for analyst role', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(403);
    });

    it('should deny access without token', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });
  });

  // ── Update User ────────────────────────────────────────────────────

  describe('PUT /api/users/:id', () => {
    it('should update user role', async () => {
      // Get user list
      const listRes = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      const analyst = listRes.body.data.users.find((u) => u.email === 'analyst@test.com');

      const res = await request(app)
        .put(`/api/users/${analyst.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roleName: 'admin' });

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('admin');
    });

    it('should deactivate a user via status update', async () => {
      const listRes = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      const analyst = listRes.body.data.users.find((u) => u.email === 'analyst@test.com');

      const res = await request(app)
        .put(`/api/users/${analyst.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false });

      expect(res.status).toBe(200);
      expect(res.body.data.is_active).toBe(false);
    });
  });

  // ── Delete (Deactivate) User ───────────────────────────────────────

  describe('DELETE /api/users/:id', () => {
    it('should deactivate a user', async () => {
      const listRes = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      const analyst = listRes.body.data.users.find((u) => u.email === 'analyst@test.com');

      const res = await request(app)
        .delete(`/api/users/${analyst.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deactivated');
    });

    it('should reject protected routes for a deactivated user with an old token', async () => {
      const listRes = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      const analyst = listRes.body.data.users.find((u) => u.email === 'analyst@test.com');

      await request(app)
        .delete(`/api/users/${analyst.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      const res = await request(app)
        .get('/api/dashboard/category-summary')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('deactivated');
    });
  });
});
