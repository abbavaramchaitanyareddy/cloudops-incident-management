const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('Authentication API (/api/auth)', () => {
  const validUser = {
    name: 'Test Engineer',
    email: 'engineer@cloudops.test',
    password: 'Password123',
    department: 'SRE',
    jobTitle: 'DevOps Engineer',
  };

  test('registers a new user and hashes password', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(validUser.email);
    expect(res.body.data.user.role).toBe('DEVELOPER');
    expect(res.body.data.user.password).toBeUndefined();

    const dbUser = await User.findOne({ email: validUser.email }).select('+password');
    expect(dbUser.password).not.toBe(validUser.password);
    expect(dbUser.password.startsWith('$2')).toBe(true);
  });

  test('prevents duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('ignores attempt to self-assign ADMIN role during registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('DEVELOPER');
  });

  test('validates invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'weak',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('logs in an existing user with valid credentials', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: validUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(validUser.email);
  });

  test('rejects login with invalid password or unknown email', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: 'WrongPassword123',
    });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body.success).toBe(false);

    const unknownUser = await request(app).post('/api/auth/login').send({
      email: 'ghost@cloudops.test',
      password: 'Password123',
    });
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.success).toBe(false);
  });

  test('protects /api/auth/me route without or with invalid token', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);
  });

  test('returns current user on /api/auth/me with valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send(validUser);
    const token = reg.body.data.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(validUser.email);
  });
});
