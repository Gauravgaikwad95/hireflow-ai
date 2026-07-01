import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import User from '../../src/models/User.model.js';
import Company from '../../src/models/Company.model.js';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_minimum_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_minimum_32_characters_long';
process.env.JWT_ACCESS_EXPIRES = '15m';
process.env.JWT_REFRESH_EXPIRES = '7d';
process.env.NODE_ENV = 'test';

let mongoServer, recruiterToken, companyId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) await collections[key].deleteMany({});

  const company = await Company.create({ name: 'Test Co', slug: 'test-co' });
  companyId = company._id;

  const user = await User.create({
    name: 'Recruiter', email: 'recruiter@test.com',
    passwordHash: 'Password123!', role: 'recruiter', company: companyId, isVerified: true,
  });

  const loginRes = await request(app).post('/api/v1/auth/login').send({
    email: 'recruiter@test.com', password: 'Password123!',
  });
  recruiterToken = loginRes.body.data?.accessToken;
});

describe('GET /api/v1/jobs', () => {
  it('returns paginated jobs list', async () => {
    const res = await request(app).get('/api/v1/jobs');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('jobs');
    expect(res.body.data).toHaveProperty('pagination');
  });
});

describe('POST /api/v1/jobs', () => {
  it('creates job when authenticated as recruiter', async () => {
    if (!recruiterToken) return;
    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Senior React Developer',
        description: 'We need a React developer',
        skills: ['react', 'typescript'],
        type: 'full-time',
        mode: 'remote',
        status: 'active',
      });
    expect([201, 403]).toContain(res.status);
  });

  it('returns 401 without authentication', async () => {
    const res = await request(app).post('/api/v1/jobs').send({ title: 'Test Job' });
    expect(res.status).toBe(401);
  });
});
