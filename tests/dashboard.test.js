const request = require('supertest');
const app = require('../src/index');
const { cleanDatabase, seedRoles, createTestUser } = require('./setup');

describe('Dashboard Module', () => {
  let roles;
  let adminToken;
  let analystToken;
  let viewerToken;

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
    await createTestUser({
      name: 'Viewer',
      email: 'viewer@test.com',
      password: 'password123',
      roleName: 'viewer',
    });

    const [adminRes, analystRes, viewerRes] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'analyst@test.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'viewer@test.com', password: 'password123' }),
    ]);

    adminToken = adminRes.body.data.token;
    analystToken = analystRes.body.data.token;
    viewerToken = viewerRes.body.data.token;

    // Create sample records
    await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 10000, type: 'income', category: 'Salary', date: '2026-03-01' });
    await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 5000, type: 'income', category: 'Freelance', date: '2026-03-15' });
    await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 3000, type: 'expense', category: 'Rent', date: '2026-03-05' });
    await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 1000, type: 'expense', category: 'Groceries', date: '2026-03-10' });
  });

  // ── Summary ────────────────────────────────────────────────────────

  describe('GET /api/dashboard/summary', () => {
    it('should return correct financial summary', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalIncome).toBe(15000);
      expect(res.body.data.totalExpenses).toBe(4000);
      expect(res.body.data.netBalance).toBe(11000);
      expect(res.body.data.totalRecords).toBe(4);
    });

    it('should be accessible to viewer', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalIncome).toBeDefined();
    });

    it('should require authentication', async () => {
      const res = await request(app).get('/api/dashboard/summary');
      expect(res.status).toBe(401);
    });
  });

  // ── Category Summary ───────────────────────────────────────────────

  describe('GET /api/dashboard/category-summary', () => {
    it('should return category breakdown for admin', async () => {
      const res = await request(app)
        .get('/api/dashboard/category-summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThan(0);

      const salary = res.body.data.find((c) => c.category === 'Salary');
      expect(salary).toBeDefined();
      expect(salary.income).toBe(10000);
    });

    it('should be accessible to analyst', async () => {
      const res = await request(app)
        .get('/api/dashboard/category-summary')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
    });

    it('should deny access to viewer', async () => {
      const res = await request(app)
        .get('/api/dashboard/category-summary')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ── Trends ─────────────────────────────────────────────────────────

  describe('GET /api/dashboard/trends', () => {
    it('should return monthly trends for admin', async () => {
      const res = await request(app)
        .get('/api/dashboard/trends')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThan(0);

      const march = res.body.data.find((m) => m.month === '2026-03');
      expect(march).toBeDefined();
      expect(march.income).toBe(15000);
      expect(march.expense).toBe(4000);
      expect(march.net).toBe(11000);
    });

    it('should deny access to viewer', async () => {
      const res = await request(app)
        .get('/api/dashboard/trends')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/dashboard/weekly-trends', () => {
    it('should return weekly trends for analyst', async () => {
      const res = await request(app)
        .get('/api/dashboard/weekly-trends')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
    });

    it('should deny access to viewer', async () => {
      const res = await request(app)
        .get('/api/dashboard/weekly-trends')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ── Recent Activity ────────────────────────────────────────────────

  describe('GET /api/dashboard/recent-activity', () => {
    it('should return recent records', async () => {
      const res = await request(app)
        .get('/api/dashboard/recent-activity')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBe(4);
    });

    it('should be accessible to viewer', async () => {
      const res = await request(app)
        .get('/api/dashboard/recent-activity')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
    });
  });
});
