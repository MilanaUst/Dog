const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

let app;
let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  process.env.JWT_SECRET = 'test-jwt-secret';

  app = require('../app');
  await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    if (Object.prototype.hasOwnProperty.call(collections, key)) {
      await collections[key].deleteMany({});
    }
  }
});

describe('Auth API', () => {
  it('should respond with health check', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'OK', message: 'Backend работает' });
  });

  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'Password123',
        role: 'user'
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user).toMatchObject({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      role: 'user'
    });
  });

  it('should reject duplicate registration email', async () => {
    await request(app).post('/api/auth/register').send({
      firstName: 'Test',
      lastName: 'User',
      email: 'duplicate@example.com',
      password: 'Password123',
      role: 'user'
    });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'duplicate@example.com',
        password: 'Password123',
        role: 'user'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Пользователь с таким email уже существует');
  });

  it('should login a registered user', async () => {
    await request(app).post('/api/auth/register').send({
      firstName: 'Login',
      lastName: 'User',
      email: 'login@example.com',
      password: 'SecretPass1',
      role: 'user'
    });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'SecretPass1'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe('login@example.com');
  });

  it('should reject login with wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      firstName: 'Login',
      lastName: 'User',
      email: 'wrongpass@example.com',
      password: 'CorrectPass1',
      role: 'user'
    });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'wrongpass@example.com',
        password: 'BadPassword'
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('message', 'Неверные учётные данные');
  });
});
