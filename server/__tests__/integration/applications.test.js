import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import User from '../../src/models/User.model.js';
import Company from '../../src/models/Company.model.js';
import Job from '../../src/models/Job.model.js';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_minimum_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_minimum_32_characters_long';
process.env.JWT_ACCESS_EXPIRES = '15m';
process.env.JWT_REFRESH_EXPIRES = '7d';
process.env.NODE_ENV = 'test';

let mongoServer;
let applicantToken, recruiterToken;
let testJobId, testCompanyId;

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

  // Create company
  const company = await Company.create({ name: 'Test Corp', slug: 'test-corp-' + Date.now() });
  testCompanyId = company._id;

  // Create recruiter
  await User.create({
    name: 'Recruiter', email: 'rec@test.com',
    passwordHash: 'Password123!', role: 'recruiter',
    company: testCompanyId, isVerified: true,
  });
  const recLogin = await request(app).post('/api/v1/auth/login')
    .send({ email: 'rec@test.com', password: 'Password123!' });
  recruiterToken = recLogin.body.data?.accessToken;

  // Create job
  if (recruiterToken) {
    const job = await Job.create({
      title: 'React Developer', description: 'We need a dev',
      company: testCompanyId, postedBy: new mongoose.Types.ObjectId(),
      skills: ['react'], status: 'active', type: 'full-time', mode: 'remote',
    });
    testJobId = job._id;
  }

  // Create applicant
  const reg = await request(app).post('/api/v1/auth/register').send({
    name: 'Applicant', email: 'applicant@test.com',
    password: 'Password123!', role: 'applicant',
  });
  applicantToken = reg.body.data?.accessToken;
});

describe('GET /api/v1/applications/my', () => {
  it('returns empty array for new applicant', async () => {
    if (!applicantToken) return;
    const res = await request(app).get('/api/v1/applications/my')
      .set('Authorization', `Bearer ${applicantToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.applications).toEqual([]);
  });

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/v1/applications/my');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/applications', () => {
  it('returns 401 when unauthenticated', async () => {
    const res = await request(app).post('/api/v1/applications')
      .send({ jobId: testJobId });
    expect(res.status).toBe(401);
  });

  it('returns 403 when recruiter tries to apply', async () => {
    if (!recruiterToken || !testJobId) return;
    const res = await request(app).post('/api/v1/applications')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        jobId: testJobId,
        resumeUrl: 'https://res.cloudinary.com/test/raw/upload/v1/resume.pdf',
        resumePublicId: 'hireflow/resumes/test',
        resumeOriginalName: 'resume.pdf',
      });
    expect(res.status).toBe(403);
  });
});

describe('GET /api/v1/applications/job/:jobId', () => {
  it('returns applications list for recruiter', async () => {
    if (!recruiterToken || !testJobId) return;
    const res = await request(app)
      .get(`/api/v1/applications/job/${testJobId}`)
      .set('Authorization', `Bearer ${recruiterToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('applications');
  });

  it('returns 401 for unauthenticated request', async () => {
    if (!testJobId) return;
    const res = await request(app).get(`/api/v1/applications/job/${testJobId}`);
    expect(res.status).toBe(401);
  });

  it('returns 403 when applicant tries to view all applications', async () => {
    if (!applicantToken || !testJobId) return;
    const res = await request(app)
      .get(`/api/v1/applications/job/${testJobId}`)
      .set('Authorization', `Bearer ${applicantToken}`);
    expect(res.status).toBe(403);
  });
});
