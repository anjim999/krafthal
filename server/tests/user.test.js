require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/config/database');

const testUser = {
  name: 'Test User',
  email: `test_${Date.now()}@example.com`,
  password: 'test123456',
};

let createdUserId;
let authToken;

beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: false });
});

afterAll(async () => {
  await sequelize.close();
});

describe('User APIs', () => {

  describe('POST /users - register', () => {
    it('should create a new user', async () => {
      const res = await request(app)
        .post('/users')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.name).toBe(testUser.name);
      expect(res.body.data.email).toBe(testUser.email);
      expect(res.body.data).not.toHaveProperty('password');

      createdUserId = res.body.data.id;
    });

    it('should return 400 if name is missing', async () => {
      const res = await request(app)
        .post('/users')
        .send({ email: 'x@x.com', password: '123456' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/users')
        .send({ name: 'X', email: 'invalid', password: '123456' });

      expect(res.status).toBe(400);
    });

    it('should return 400 if password is too short', async () => {
      const res = await request(app)
        .post('/users')
        .send({ name: 'X', email: 'x2@x.com', password: '12' });

      expect(res.status).toBe(400);
    });

    it('should fail for duplicate email', async () => {
      const res = await request(app)
        .post('/users')
        .send(testUser);

      expect(res.status).toBe(400);
    });
  });

  describe('POST /users/login', () => {
    it('should login and return a token', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({ email: testUser.email, password: testUser.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data).toHaveProperty('user');

      authToken = res.body.data.token;
    });

    it('should return 401 for wrong password', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({ email: testUser.email, password: 'wrongpassword' });

      expect(res.status).toBe(401);
    });

    it('should return 400 if email is missing', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({ password: '123456' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /users/:id', () => {
    it('should get user by id', async () => {
      const res = await request(app)
        .get(`/users/${createdUserId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(createdUserId);
    });

    it('should return 404 for non-existent user', async () => {
      const res = await request(app)
        .get('/users/00000000-0000-0000-0000-000000000000');

      expect(res.status).toBe(404);
    });
  });
});
