// Shared setup for the test files: they run against a real MongoDB, so indexes,
// schema validation and queries behave exactly as in the app.
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const connectDB = require('../config/db');
const { mongoUri } = require('../config/env');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const models = [User, Listing, Conversation, Message];
const TEST_PASSWORD = 'Test@12345';

function useTestDatabase() {
  beforeAll(async () => {
    await connectDB(mongoUri);
    // The tests wipe the database, so insist on a name that ends in "_test".
    if (!mongoose.connection.name.endsWith('_test')) {
      throw new Error(`Refusing to run tests against "${mongoose.connection.name}"`);
    }
    await mongoose.connection.dropDatabase();
    await Promise.all(models.map((m) => m.syncIndexes()));
  });

  // Every test starts from an empty database, so tests do not depend on order.
  beforeEach(() => Promise.all(models.map((m) => m.deleteMany({}))));

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

// Registers and logs in through the real API. An admin is made by changing the
// role in the database, because no endpoint can grant it.
async function createUser(name, { role, ...profile } = {}) {
  const email = `${name.toLowerCase()}@example.com`;
  await request(app).post('/api/auth/register')
    .send({ name, email, password: TEST_PASSWORD }).expect(201);
  if (role) await User.updateOne({ email }, { role });

  const res = await request(app).post('/api/auth/login')
    .send({ email, password: TEST_PASSWORD }).expect(200);
  const auth = bearer(res.body.token);

  if (Object.keys(profile).length) {
    await request(app).patch('/api/users/me').set(auth).send(profile).expect(200);
  }
  return { id: res.body.user._id, email, auth };
}

const sampleListing = {
  title: 'Acoustic guitar lessons',
  skill: 'Guitar',
  category: 'music',
  level: 'beginner',
  type: 'teach',
  description: 'Chords and strumming',
};

async function createListing(user, overrides = {}) {
  const res = await request(app).post('/api/listings')
    .set(user.auth).send({ ...sampleListing, ...overrides }).expect(201);
  return res.body.listing;
}

module.exports = {
  app, request, useTestDatabase, createUser, createListing, sampleListing, bearer, TEST_PASSWORD,
};
