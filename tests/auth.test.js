const request = require('supertest');
const app = require('../src/index');
const { cleanDatabase, seedRoles, createTestUser } = require('./setup');

describe('Auth Module', () => {
  let roles;

  beforeEach(async () => {
    await cleanDatabase();
    roles = await seedRoles();
  });

  // ── Registration ───────────────────────────────────────────────────

  describe('POST /api/auth/register', () => {
    it('should register a new user with default viewer role', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('test@example.com');
      expect(res.body.data.role).toBe('viewer');
    });

    it('should ignore privileged role input and still create a viewer', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Admin Test',
          email: 'admin@example.com',
          password: 'password123',
          roleName: 'admin',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.role).toBe('viewer');
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User 1', email: 'dup@example.com', password: 'password123' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User 2', email: 'dup@example.com', password: 'password123' });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid input', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: '', email: 'bad-email', password: '12' });

      expect(res.status).toBe(400);
      expect(res.body.errors).toBeDefined();
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });

  // ── Login ──────────────────────────────────────────────────────────

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'login@example.com', password: 'password123' });
    });

    it('should login with valid credentials and return token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('login@example.com');
    });

    it('should reject wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject non-existent user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'password123' });

      expect(res.status).toBe(401);
    });
  });

  // ── Profile ──────────────────────────────────────────────────────────

  describe('GET /api/auth/me', () => {
    let token;

    beforeEach(async () => {
      await createTestUser({
        name: 'Me User',
        email: 'me@example.com',
        password: 'password123',
        roleName: 'analyst',
      });
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'me@example.com', password: 'password123' });
      token = loginRes.body.data.token;
    });

    it('should return the authenticated user profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('me@example.com');
      expect(res.body.data.role).toBe('analyst');
      expect(res.body.data.password_hash).toBeUndefined();
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('should reject invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalidtoken123');
      expect(res.status).toBe(401);
    });
  });

  describe('deactivated users', () => {
    it('should reject login for a deactivated user', async () => {
      await createTestUser({
        name: 'Inactive User',
        email: 'inactive@example.com',
        password: 'password123',
        roleName: 'viewer',
        isActive: false,
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'inactive@example.com', password: 'password123' });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('deactivated');
    });
  });
});
