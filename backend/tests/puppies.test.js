const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');
const Kennel = require('../models/Kennel');
const Puppy = require('../models/Puppy');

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

const createOwnerAndKennel = async () => {
  const password = await bcrypt.hash('OwnerPass1', 10);
  const user = await User.create({
    firstName: 'Owner',
    lastName: 'Tester',
    email: 'owner@example.com',
    password,
    role: 'owner'
  });

  const kennel = await Kennel.create({
    name: 'Owner Kennel',
    owner: user._id,
    location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' },
    contact: { email: 'owner@example.com' },
    breeds: ['German Shepherd'],
    status: 'approved'
  });

  const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);
  return { user, token, kennel };
};

describe('Puppies API', () => {
  it('should create a puppy for kennel owner', async () => {
    const { token, kennel } = await createOwnerAndKennel();

    const response = await request(app)
      .post('/api/puppies')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Max',
        breed: 'German Shepherd',
        gender: 'male',
        dateOfBirth: '2024-01-15',
        kennelId: kennel._id.toString(),
        description: 'Strong puppy',
        price: 1500,
        class: 'show'
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Max',
      breed: 'German Shepherd',
      gender: 'male',
      description: 'Strong puppy',
      price: 1500,
      class: 'show'
    });
  });

  it('should forbid creating puppy for non-owner user', async () => {
    const { kennel } = await createOwnerAndKennel();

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
      .post('/api/puppies')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Buddy',
        breed: 'Labrador',
        gender: 'male',
        dateOfBirth: '2024-02-10',
        kennelId: kennel._id.toString(),
        price: 900,
        class: 'pet'
      });

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('message', 'Доступ запрещён');
  });

  it('should get puppies list and filter by breed', async () => {
    const { token, kennel } = await createOwnerAndKennel();

    const puppyData = [
      { name: 'Max', breed: 'German Shepherd', gender: 'male', dateOfBirth: '2024-01-15', kennel: kennel._id, available: true },
      { name: 'Luna', breed: 'Labrador', gender: 'female', dateOfBirth: '2024-03-01', kennel: kennel._id, available: false }
    ];
    await Puppy.create(puppyData);

    const response = await request(app).get('/api/puppies').query({ breed: 'Labrador' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({ breed: 'Labrador', name: 'Luna' });
  });

  it('should update puppy only by kennel owner', async () => {
    const { token, kennel } = await createOwnerAndKennel();
    const puppy = await Puppy.create({
      name: 'Zeus',
      breed: 'German Shepherd',
      gender: 'male',
      dateOfBirth: '2024-02-05',
      kennel: kennel._id,
      price: 1200
    });

    const response = await request(app)
      .put(`/api/puppies/${puppy._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 1300 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('price', 1300);
  });

  it('should delete puppy by kennel owner', async () => {
    const { token, kennel } = await createOwnerAndKennel();
    const puppy = await Puppy.create({
      name: 'Milo',
      breed: 'German Shepherd',
      gender: 'male',
      dateOfBirth: '2024-02-05',
      kennel: kennel._id,
      price: 1100
    });

    const response = await request(app)
      .delete(`/api/puppies/${puppy._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message', 'Щенок удалён');
  });
});
