const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const createUserAndToken = async ({ name, email, role = 'DEVELOPER' }) => {
  const user = await User.create({
    name,
    email,
    password: 'Password123',
    role,
    department: 'Cloud Ops',
    jobTitle: role === 'ADMIN' ? 'SRE Lead' : 'Cloud Engineer',
  });
  return { user, token: generateToken(user._id, user.role) };
};

describe('Incidents API (/api/incidents)', () => {
  let admin;
  let devA;
  let devB;

  beforeEach(async () => {
    admin = await createUserAndToken({ name: 'Admin User', email: 'admin@test.dev', role: 'ADMIN' });
    devA = await createUserAndToken({ name: 'Dev Alpha', email: 'deva@test.dev', role: 'DEVELOPER' });
    devB = await createUserAndToken({ name: 'Dev Beta', email: 'devb@test.dev', role: 'DEVELOPER' });
  });

  test('blocks unauthenticated access to incidents', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.status).toBe(401);
  });

  test('creates, reads, updates, and deletes an incident as creator', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${devA.token}`)
      .send({
        title: 'Production Redis memory saturation',
        description: 'Redis memory utilization crossed 95% on primary shard in us-east-1.',
        category: 'Database',
        priority: 'CRITICAL',
        status: 'OPEN',
        environment: 'Production',
        affectedService: 'redis-primary',
        assignedTo: devB.user._id.toString(),
      });

    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.data.incident._id;
    expect(createRes.body.data.incident.incidentKey).toMatch(/^INC-/);
    expect(createRes.body.data.incident.createdBy._id).toBe(devA.user._id.toString());

    const getRes = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devA.token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.permissions.canEdit).toBe(true);
    expect(getRes.body.data.permissions.canDelete).toBe(true);

    const updateRes = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devB.token}`) // assignee can edit
      .send({
        status: 'RESOLVED',
        resolutionNotes: 'Scaled cluster and evicted expired cache keys.',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.incident.status).toBe('RESOLVED');
    expect(updateRes.body.data.incident.resolvedAt).toBeTruthy();

    // Assignee (non-creator, non-admin) cannot delete
    const deniedDelete = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devB.token}`);
    expect(deniedDelete.status).toBe(403);

    // Creator can delete
    const deleteRes = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devA.token}`);
    expect(deleteRes.status).toBe(200);
  });

  test('prevents unrelated developer from editing or deleting another user incident', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${devA.token}`)
      .send({
        title: 'API Gateway TLS handshake failure',
        description: 'Clients seeing intermittent TLS handshake errors on ingress gateway.',
        category: 'Security',
        priority: 'HIGH',
      });

    const incidentId = createRes.body.data.incident._id;

    const editRes = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devB.token}`)
      .send({ status: 'RESOLVED' });
    expect(editRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${devB.token}`);
    expect(deleteRes.status).toBe(403);

    // Admin can manage any incident
    const adminEdit = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'IN_PROGRESS' });
    expect(adminEdit.status).toBe(200);
  });

  test('supports search, status/priority/category filtering, sorting, and pagination', async () => {
    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Database replica lag alert',
        description: 'Read replica is lagging 45 seconds behind primary database.',
        category: 'Database',
        priority: 'CRITICAL',
        status: 'OPEN',
      });

    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Kubernetes ingress timeout',
        description: 'NGINX ingress returning 504 timeouts for checkout API.',
        category: 'Kubernetes',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
      });

    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'CI build cache corruption',
        description: 'Docker layer cache corrupted on runner pool 2.',
        category: 'CI/CD',
        priority: 'LOW',
        status: 'RESOLVED',
      });

    const searchRes = await request(app)
      .get('/api/incidents?search=replica')
      .set('Authorization', `Bearer ${devA.token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.incidents).toHaveLength(1);
    expect(searchRes.body.data.incidents[0].title).toContain('replica');

    const filterRes = await request(app)
      .get('/api/incidents?status=OPEN&priority=CRITICAL&category=Database')
      .set('Authorization', `Bearer ${devA.token}`);
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.incidents).toHaveLength(1);

    const pageRes = await request(app)
      .get('/api/incidents?page=1&limit=2&sort=oldest')
      .set('Authorization', `Bearer ${devA.token}`);
    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data.incidents).toHaveLength(2);
    expect(pageRes.body.data.pagination.total).toBe(3);
    expect(pageRes.body.data.pagination.totalPages).toBe(2);
  });

  test('validates incident payload and invalid ObjectId', async () => {
    const invalidPayload = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${devA.token}`)
      .send({
        title: 'Bad',
        description: 'Too short',
        priority: 'SUPER_URGENT',
      });
    expect(invalidPayload.status).toBe(400);

    const badId = await request(app)
      .get('/api/incidents/not-a-valid-id')
      .set('Authorization', `Bearer ${devA.token}`);
    expect(badId.status).toBe(400);
  });
});
