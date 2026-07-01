import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_minimum_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_minimum_32_characters_long';
process.env.JWT_ACCESS_EXPIRES = '15m';
process.env.JWT_REFRESH_EXPIRES = '7d';
process.env.NODE_ENV = 'test';

let mongoServer;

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
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

describe('POST /api/v1/auth/register', () => {
  it('registers a new user successfully', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
      role: 'applicant',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('john@example.com');
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it('returns 409 for duplicate email', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Jane', email: 'jane@example.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane Again', email: 'jane@example.com', password: 'Password123!',
    });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('logs in with valid credentials', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Test User', email: 'test@example.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'test@example.com', password: 'Password123!',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it('returns 401 for wrong password', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Test', email: 'user@example.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com', password: 'WrongPassword',
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('returns user profile with valid token', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Me User', email: 'me@example.com', password: 'Password123!',
    });
    const token = reg.body.data.accessToken;
    const res = await request(app).get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('me@example.com');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });
});
