const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { app, request, useTestDatabase, createUser, bearer, TEST_PASSWORD } = require('./helpers');

useTestDatabase();

const newUser = { name: 'Asha', email: 'Asha@Example.com', password: TEST_PASSWORD };

describe('register and login', () => {
  test('registers a user, hashes the password and never returns the hash', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ ...newUser, role: 'admin' }).expect(201);

    expect(res.body.user.email).toBe('asha@example.com');
    expect(res.body.user.role).toBe('user'); // the role in the body is ignored
    expect(res.body.user.passwordHash).toBeUndefined();

    const saved = await User.findOne({ email: 'asha@example.com' }).select('+passwordHash');
    expect(saved.passwordHash).not.toBe(TEST_PASSWORD);
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/); // bcrypt format
  });

  test('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(newUser).expect(201);
    await request(app).post('/api/auth/register').send(newUser).expect(409);
  });

  test('rejects invalid input with 400', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' }).expect(400);
    expect(res.body.errors.map((e) => e.field).sort()).toEqual(['email', 'name', 'password']);
  });

  test('logs in with the right password and the token works on /me', async () => {
    await request(app).post('/api/auth/register').send(newUser).expect(201);
    const login = await request(app).post('/api/auth/login')
      .send({ email: newUser.email, password: TEST_PASSWORD }).expect(200);

    const me = await request(app).get('/api/auth/me').set(bearer(login.body.token)).expect(200);
    expect(me.body.user.email).toBe('asha@example.com');
  });

  test('rejects a wrong password and an injection attempt', async () => {
    await request(app).post('/api/auth/register').send(newUser).expect(201);
    await request(app).post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong-password' }).expect(401);
    await request(app).post('/api/auth/login')
      .send({ email: { $ne: null }, password: TEST_PASSWORD }).expect(400);
  });
});

describe('protected routes', () => {
  test.each([
    ['get', '/api/auth/me'],
    ['get', '/api/listings'],
    ['get', '/api/users/matches'],
    ['get', '/api/conversations'],
    ['get', '/api/admin/users'],
  ])('%s %s rejects a missing token with 401', async (method, url) => {
    await request(app)[method](url).expect(401);
  });

  test('rejects a token signed with another secret', async () => {
    const forged = jwt.sign({}, 'some-other-secret', { subject: '507f1f77bcf86cd799439011' });
    await request(app).get('/api/auth/me').set(bearer(forged)).expect(401);
  });

  test('rejects a valid token once the account is deleted', async () => {
    const user = await createUser('Gone');
    await User.findByIdAndDelete(user.id);
    await request(app).get('/api/auth/me').set(user.auth).expect(401);
  });
});

describe('profile', () => {
  test('updates only my own profile, normalising skills and ignoring role', async () => {
    const user = await createUser('Ravi');
    const res = await request(app).patch('/api/users/me').set(user.auth)
      .send({ bio: 'Hi', skillsOffered: [' React ', 'react'], role: 'admin' }).expect(200);

    expect(res.body.user.skillsOffered).toEqual(['react']);
    expect(res.body.user.role).toBe('user');
  });

  test('hides email and role on public profiles', async () => {
    const viewer = await createUser('Viewer');
    const other = await createUser('Other');
    const res = await request(app).get(`/api/users/${other.id}`).set(viewer.auth).expect(200);
    expect(res.body.user.email).toBeUndefined();
    expect(res.body.user.role).toBeUndefined();
  });
});
