const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');
const Kennel = require('../models/Kennel');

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

const createOwnerToken = async () => {
  const password = await bcrypt.hash('OwnerPass1', 10);
  const user = await User.create({
    firstName: 'Owner',
    lastName: 'Tester',
    email: 'owner@example.com',
    password,
    role: 'owner'
  });

  const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);
  return { token, user };
};

describe('Kennels API', () => {
  it('should create kennel for owner user', async () => {
    const { token, user } = await createOwnerToken();
    const response = await request(app)
      .post('/api/kennels')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Kennel',
        description: 'Best kennel',
        location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' },
        contact: { email: 'info@test.ru', phone: '+70000000000', website: 'https://test.ru' },
        breeds: ['German Shepherd']
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Test Kennel',
      description: 'Best kennel',
      location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' }
    });
    expect(response.body.owner).toBe(user._id.toString());
  });

  it('should forbid kennel creation for non-owner users', async () => {
    const password = await bcrypt.hash('UserPass1', 10);
    const user = await User.create({
      firstName: 'Simple',
      lastName: 'User',
      email: 'user@example.com',
      password,
      role: 'user'
    });
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);

    const response = await request(app)
      .post('/api/kennels')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Kennel',
        description: 'Best kennel',
        location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' },
        contact: { email: 'info@test.ru', phone: '+70000000000', website: 'https://test.ru' },
        breeds: ['German Shepherd']
      });

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('message', 'Доступ запрещён');
  });

  it('should retrieve approved kennels by default', async () => {
    const owner = await User.create({
      firstName: 'Owner',
      lastName: 'Tester',
      email: 'owner2@example.com',
      password: await bcrypt.hash('OwnerPass2', 10),
      role: 'owner'
    });

    await Kennel.create([{
      name: 'Approved Kennel',
      owner: owner._id,
      status: 'approved',
      location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' },
      contact: { email: 'info@approved.ru' }
    }, {
      name: 'Pending Kennel',
      owner: owner._id,
      status: 'pending',
      location: { country: 'Russia', city: 'Moscow', address: 'Lenina 2' },
      contact: { email: 'info@pending.ru' }
    }]);

    const response = await request(app).get('/api/kennels');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toHaveProperty('status', 'approved');
  });
});
