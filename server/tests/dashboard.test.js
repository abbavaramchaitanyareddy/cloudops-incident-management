const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Incident = require('../models/Incident');
const generateToken = require('../utils/generateToken');

describe('Dashboard Stats API (/api/dashboard/stats)', () => {
  test('requires authentication', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(401);
  });

  test('returns accurate aggregated statistics and chart series', async () => {
    const user = await User.create({
      name: 'SRE Lead',
      email: 'sre@test.dev',
      password: 'Password123',
      role: 'ADMIN',
    });
    const token = generateToken(user._id, user.role);

    await Incident.insertMany([
      {
        title: 'Critical DB outage in region A',
        description: 'Primary database node became unreachable during failover.',
        category: 'Database',
        priority: 'CRITICAL',
        status: 'OPEN',
        createdBy: user._id,
      },
      {
        title: 'High CPU on worker fleet',
        description: 'Worker pool CPU sustained at 96% for 15 minutes.',
        category: 'Compute',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        createdBy: user._id,
      },
      {
        title: 'Minor log rotation warning',
        description: 'Audit log archive job completed with minor retry warning.',
        category: 'Monitoring',
        priority: 'LOW',
        status: 'RESOLVED',
        createdBy: user._id,
      },
    ]);

    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.summary).toMatchObject({
      totalIncidents: 3,
      openIncidents: 1,
      inProgressIncidents: 1,
      resolvedIncidents: 1,
      criticalIncidents: 1,
      activeCriticalIncidents: 1,
      resolutionRate: 33,
    });
    expect(res.body.data.charts.byPriority).toHaveLength(4);
    expect(res.body.data.charts.byStatus).toHaveLength(3);
    expect(res.body.data.recentIncidents).toHaveLength(3);
  });
});
