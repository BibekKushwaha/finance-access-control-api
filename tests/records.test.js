const request = require('supertest');
const app = require('../src/index');
const { cleanDatabase, seedRoles, createTestUser } = require('./setup');

describe('Records Module', () => {
  let roles;
  let adminToken;
  let analystToken;
  let viewerToken;
  let recordId;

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
  });

  // ── Create Record ──────────────────────────────────────────────────

  describe('POST /api/records', () => {
    it('should allow admin to create a record', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 5000,
          type: 'income',
          category: 'Salary',
          date: '2026-03-01',
          description: 'March salary',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.amount).toBe('5000.00');
      expect(res.body.data.type).toBe('income');
      recordId = res.body.data.id;
    });

    it('should deny analyst from creating records', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          amount: 5000,
          type: 'income',
          category: 'Salary',
          date: '2026-03-01',
        });

      expect(res.status).toBe(403);
    });

    it('should deny viewer from creating records', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          amount: 5000,
          type: 'income',
          category: 'Salary',
          date: '2026-03-01',
        });

      expect(res.status).toBe(403);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: -100 });

      expect(res.status).toBe(400);
      expect(res.body.errors).toBeDefined();
    });
  });

  // ── List Records ───────────────────────────────────────────────────

  describe('GET /api/records', () => {
    beforeEach(async () => {
      // Create some records as admin
      await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 5000, type: 'income', category: 'Salary', date: '2026-01-15' });
      await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 2000, type: 'expense', category: 'Rent', date: '2026-02-10' });
      await request(app).post('/api/records').set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 3000, type: 'income', category: 'Freelance', date: '2026-03-20' });
    });

    it('should list all records for analyst', async () => {
      const res = await request(app)
        .get('/api/records')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.records.length).toBe(3);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter records by type', async () => {
      const res = await request(app)
        .get('/api/records?type=income')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.records.every((r) => r.type === 'income')).toBe(true);
    });

    it('should filter by date range', async () => {
      const res = await request(app)
        .get('/api/records?startDate=2026-02-01&endDate=2026-02-28')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.records.length).toBe(1);
    });

    it('should return pagination metadata after filtering', async () => {
      const res = await request(app)
        .get('/api/records?type=income&page=1&limit=1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.records).toHaveLength(1);
      expect(res.body.data.pagination.total).toBe(2);
      expect(res.body.data.pagination.totalPages).toBe(2);
    });

    it('should deny viewer from listing records', async () => {
      const res = await request(app)
        .get('/api/records')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ── Update Record ──────────────────────────────────────────────────

  describe('PUT /api/records/:id', () => {
    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 1000, type: 'expense', category: 'Groceries', date: '2026-03-01' });
      recordId = createRes.body.data.id;
    });

    it('should allow admin to update a record', async () => {
      const res = await request(app)
        .put(`/api/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 1500, category: 'Food' });

      expect(res.status).toBe(200);
      expect(res.body.data.amount).toBe('1500.00');
      expect(res.body.data.category).toBe('Food');
    });

    it('should deny analyst from updating records', async () => {
      const res = await request(app)
        .put(`/api/records/${recordId}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ amount: 5000 });

      expect(res.status).toBe(403);
    });
  });

  // ── Delete Record ──────────────────────────────────────────────────

  describe('DELETE /api/records/:id', () => {
    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 500, type: 'expense', category: 'Transport', date: '2026-03-01' });
      recordId = createRes.body.data.id;
    });

    it('should soft-delete a record', async () => {
      const res = await request(app)
        .delete(`/api/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);

      // Verify it's not returned in listing
      const listRes = await request(app)
        .get('/api/records')
        .set('Authorization', `Bearer ${adminToken}`);

      const found = listRes.body.data.records.find((r) => r.id === recordId);
      expect(found).toBeUndefined();
    });

    it('should exclude deleted records from dashboard summary totals', async () => {
      await request(app)
        .delete(`/api/records/${recordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      const summaryRes = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(summaryRes.status).toBe(200);
      expect(summaryRes.body.data.totalRecords).toBe(0);
    });
  });
});
