const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');
const Kennel = require('../models/Kennel');
const Review = require('../models/Review');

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

const createKennelWithUser = async () => {
  const password = await bcrypt.hash('OwnerPass1', 10);
  const user = await User.create({
    firstName: 'Owner',
    lastName: 'Tester',
    email: 'owner@example.com',
    password,
    role: 'owner'
  });

  const kennel = await Kennel.create({
    name: 'Review Kennel',
    owner: user._id,
    location: { country: 'Russia', city: 'Moscow', address: 'Lenina 1' },
    contact: { email: 'owner@example.com' },
    breeds: ['German Shepherd'],
    status: 'approved'
  });

  const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);
  return { user, token, kennel };
};

describe('Reviews API', () => {
  it('should create a review and update kennel rating', async () => {
    const { token, kennel } = await createKennelWithUser();
    const user = await User.create({
      firstName: 'Reviewer',
      lastName: 'Tester',
      email: 'reviewer@example.com',
      password: await bcrypt.hash('ReviewerPass1', 10),
      role: 'user'
    });
    const authToken = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);

    const response = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        kennelId: kennel._id.toString(),
        rating: 5,
        title: 'Great kennel',
        text: 'The staff was professional and puppies are healthy.'
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      kennel: kennel._id.toString(),
      rating: 5,
      title: 'Great kennel'
    });

    const updatedKennel = await Kennel.findById(kennel._id);
    expect(updatedKennel.rating).toBe(5);
    expect(updatedKennel.reviewCount).toBe(1);
  });

  it('should retrieve reviews for a kennel', async () => {
    const { kennel } = await createKennelWithUser();
    const user = await User.create({
      firstName: 'Reviewer',
      lastName: 'Tester',
      email: 'reviewer2@example.com',
      password: await bcrypt.hash('ReviewerPass2', 10),
      role: 'user'
    });

    await Review.create({
      kennel: kennel._id,
      author: user._id,
      rating: 4,
      title: 'Good kennel',
      text: 'I liked how friendly the breeder was.'
    });

    const response = await request(app).get(`/api/reviews/kennel/${kennel._id}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      rating: 4,
      title: 'Good kennel'
    });
  });
});
