const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

describe('Users API (/api/users)', () => {
  let admin;
  let adminToken;
  let dev;
  let devToken;

  beforeEach(async () => {
    admin = await User.create({
      name: 'Admin Ops',
      email: 'admin.users@test.dev',
      password: 'Password123',
      role: 'ADMIN',
    });
    dev = await User.create({
      name: 'Developer Ops',
      email: 'dev.users@test.dev',
      password: 'Password123',
      role: 'DEVELOPER',
    });
    adminToken = generateToken(admin._id, admin.role);
    devToken = generateToken(dev._id, dev.role);
  });

  test('restricts GET /api/users to ADMIN only', async () => {
    const denied = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${devToken}`);
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.users.length).toBeGreaterThanOrEqual(2);
  });

  test('allows user to read and update own profile without escalating role', async () => {
    const profileRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${devToken}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.email).toBe(dev.email);

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${devToken}`)
      .send({
        name: 'Updated Dev Name',
        department: 'Infrastructure',
        role: 'ADMIN', // should be ignored
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Updated Dev Name');
    expect(updateRes.body.data.user.role).toBe('DEVELOPER');
  });

  test('allows admin to update another user role and prevents self-demotion', async () => {
    const selfDemote = await request(app)
      .patch(`/api/users/${admin._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'DEVELOPER' });
    expect(selfDemote.status).toBe(400);

    const promote = await request(app)
      .patch(`/api/users/${dev._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'ADMIN' });
    expect(promote.status).toBe(200);
    expect(promote.body.data.user.role).toBe('ADMIN');
  });
});
