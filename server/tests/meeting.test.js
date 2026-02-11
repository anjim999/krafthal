require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/config/database');

let authToken;
let userId;
let meetingId;

const uniqueEmail = `meeting_test_${Date.now()}@example.com`;

beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: false });

  // create a user and login to get a token
  const userRes = await request(app)
    .post('/users')
    .send({ name: 'Meeting Tester', email: uniqueEmail, password: 'test123456' });

  userId = userRes.body.data.id;

  const loginRes = await request(app)
    .post('/users/login')
    .send({ email: uniqueEmail, password: 'test123456' });

  authToken = loginRes.body.data.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Meeting APIs', () => {

  describe('POST /meetings - create', () => {
    it('should create a meeting', async () => {
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Team Standup',
          startTime: '2026-03-15T10:00:00.000Z',
          endTime: '2026-03-15T10:30:00.000Z',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.title).toBe('Team Standup');

      meetingId = res.body.data.id;
    });

    it('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          startTime: '2026-03-15T11:00:00.000Z',
          endTime: '2026-03-15T11:30:00.000Z',
        });

      expect(res.status).toBe(400);
    });

    it('should return 400 if startTime >= endTime', async () => {
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Bad Meeting',
          startTime: '2026-03-15T12:00:00.000Z',
          endTime: '2026-03-15T11:00:00.000Z',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('startTime must be before endTime');
    });

    it('should return 401 without auth token', async () => {
      const res = await request(app)
        .post('/meetings')
        .send({
          title: 'No Auth',
          startTime: '2026-03-15T14:00:00.000Z',
          endTime: '2026-03-15T14:30:00.000Z',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('conflict detection', () => {
    it('should reject overlapping meeting', async () => {
      // existing: 10:00-10:30, new: 10:15-10:45 -> overlap
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Overlapping',
          startTime: '2026-03-15T10:15:00.000Z',
          endTime: '2026-03-15T10:45:00.000Z',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Time slot already booked');
    });

    it('should allow back-to-back meeting', async () => {
      // existing: 10:00-10:30, new: 10:30-11:00 -> no overlap
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Back to back',
          startTime: '2026-03-15T10:30:00.000Z',
          endTime: '2026-03-15T11:00:00.000Z',
        });

      expect(res.status).toBe(201);
    });

    it('should reject meeting that wraps around existing', async () => {
      // existing: 10:00-10:30, new: 09:00-12:00 -> overlap
      const res = await request(app)
        .post('/meetings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Wrapping',
          startTime: '2026-03-15T09:00:00.000Z',
          endTime: '2026-03-15T12:00:00.000Z',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Time slot already booked');
    });
  });

  describe('GET /meetings - list', () => {
    it('should list meetings with pagination', async () => {
      const res = await request(app)
        .get('/meetings?page=1&limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('meetings');
      expect(res.body.data).toHaveProperty('total');
      expect(res.body.data).toHaveProperty('page');
      expect(res.body.data).toHaveProperty('totalPages');
    });

    it('should filter by date range', async () => {
      const res = await request(app)
        .get('/meetings?startDate=2026-03-15T00:00:00.000Z&endDate=2026-03-16T00:00:00.000Z')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.meetings.length).toBeGreaterThan(0);
    });
  });

  describe('GET /meetings/:id', () => {
    it('should get meeting by id', async () => {
      const res = await request(app)
        .get(`/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(meetingId);
    });

    it('should return 404 for non-existent meeting', async () => {
      const res = await request(app)
        .get('/meetings/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /meetings/:id - update', () => {
    it('should update meeting title', async () => {
      const res = await request(app)
        .put(`/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated Standup' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Standup');
    });

    it('should reject update that causes conflict', async () => {
      // try to move first meeting to overlap with back-to-back (10:30-11:00)
      const res = await request(app)
        .put(`/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          startTime: '2026-03-15T10:30:00.000Z',
          endTime: '2026-03-15T11:00:00.000Z',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Time slot already booked');
    });
  });

  describe('DELETE /meetings/:id', () => {
    it('should soft delete a meeting', async () => {
      const res = await request(app)
        .delete(`/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
    });

    it('should return 404 for deleted meeting', async () => {
      const res = await request(app)
        .get(`/meetings/${meetingId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });
  });
});
