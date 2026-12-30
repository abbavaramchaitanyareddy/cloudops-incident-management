const request = require('supertest');
const app = require('../app');
const { connectDB } = require('../config/db');

describe('Database & Health handling', () => {
  test('throws descriptive error when MONGO_URI is missing', async () => {
    const originalUri = process.env.MONGO_URI;
    delete process.env.MONGO_URI;
    await expect(connectDB()).rejects.toThrow('MONGO_URI environment variable is not defined');
    if (originalUri !== undefined) {
      process.env.MONGO_URI = originalUri;
    }
  });

  test('health endpoint reports connected database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  test('unknown route returns consistent 404 JSON response', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });
});
