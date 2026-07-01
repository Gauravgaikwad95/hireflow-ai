import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Application from '../../src/models/Application.model.js';
import Job from '../../src/models/Job.model.js';
import Company from '../../src/models/Company.model.js';
import User from '../../src/models/User.model.js';
import {
  getOverviewKPIs,
  getFunnelData,
  getTimeToHire,
} from '../../src/services/analytics.service.js';

let mongoServer;
let companyId, jobId, userId;

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const company = await Company.create({ name: 'Analytics Co', slug: 'analytics-co' });
  companyId = company._id;

  const user = await User.create({
    name: 'Test', email: 'test@test.com',
    passwordHash: 'hash', role: 'applicant', isVerified: true,
  });
  userId = user._id;

  const job = await Job.create({
    title: 'Dev', description: 'Dev role', company: companyId,
    postedBy: userId, status: 'active', type: 'full-time', mode: 'remote',
  });
  jobId = job._id;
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
  await Application.deleteMany({});
});

async function createApp(overrides = {}) {
  return Application.create({
    job: jobId,
    applicant: userId,
    company: companyId,
    resume: { url: 'https://example.com/r.pdf', publicId: 'pub1', originalName: 'r.pdf' },
    currentStage: 'Applied',
    status: 'applied',
    appliedAt: daysAgo(10),
    ...overrides,
  });
}

// ─────────────────────────────────────────────────────────────────────────────

describe('getOverviewKPIs', () => {
  it('returns zero counts for empty data', async () => {
    const result = await getOverviewKPIs(companyId, daysAgo(30), new Date());
    expect(result.totalApplications).toBe(0);
    expect(result.hired).toBe(0);
    expect(result.rejected).toBe(0);
    expect(result.conversionRate).toBe(0);
  });

  it('counts total applications correctly', async () => {
    await createApp();
    await createApp();
    await createApp({ status: 'hired', currentStage: 'Hired' });

    const result = await getOverviewKPIs(companyId, daysAgo(30), new Date());
    expect(result.totalApplications).toBe(3);
    expect(result.hired).toBe(1);
  });

  it('calculates conversion rate correctly', async () => {
    await createApp({ status: 'hired' });
    await createApp({ status: 'hired' });
    await createApp({ status: 'rejected' });
    await createApp({ status: 'applied' });

    const result = await getOverviewKPIs(companyId, daysAgo(30), new Date());
    expect(result.totalApplications).toBe(4);
    expect(result.hired).toBe(2);
    expect(result.conversionRate).toBe(50);
  });

  it('calculates average AI score', async () => {
    await createApp({ aiScore: 80 });
    await createApp({ aiScore: 60 });
    await createApp({ aiScore: 40 });

    const result = await getOverviewKPIs(companyId, daysAgo(30), new Date());
    expect(result.avgAiScore).toBe(60);
  });

  it('excludes applications outside the date range', async () => {
    // Create one old application (60 days ago — outside 30-day window)
    await createApp({ appliedAt: daysAgo(60) });
    await createApp({ appliedAt: daysAgo(5) }); // inside window

    const result = await getOverviewKPIs(companyId, daysAgo(30), new Date());
    expect(result.totalApplications).toBe(1); // only the recent one
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('getFunnelData', () => {
  it('returns all pipeline stages with zero counts when empty', async () => {
    const result = await getFunnelData(companyId, daysAgo(30), new Date());
    expect(result).toHaveLength(6); // Applied → Hired
    for (const item of result) {
      expect(item).toHaveProperty('stage');
      expect(item).toHaveProperty('count');
      expect(item.count).toBe(0);
    }
  });

  it('counts candidates correctly per stage', async () => {
    await createApp({ currentStage: 'Applied' });
    await createApp({ currentStage: 'Applied' });
    await createApp({ currentStage: 'Screening' });
    await createApp({ currentStage: 'Hired' });

    const result = await getFunnelData(companyId, daysAgo(30), new Date());
    const stageMap = Object.fromEntries(result.map((r) => [r.stage, r.count]));

    expect(stageMap['Applied']).toBe(2);
    expect(stageMap['Screening']).toBe(1);
    expect(stageMap['Hired']).toBe(1);
    expect(stageMap['Interview']).toBe(0);
  });

  it('returns stages in the correct order', async () => {
    const result = await getFunnelData(companyId, daysAgo(30), new Date());
    const stages = result.map((r) => r.stage);
    expect(stages).toEqual(['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired']);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('getTimeToHire', () => {
  it('returns an empty array when no hires exist', async () => {
    const result = await getTimeToHire(companyId);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('calculates average days to hire correctly', async () => {
    const appliedAt = daysAgo(20);
    const hiredAt   = daysAgo(5);

    await createApp({
      status: 'hired',
      currentStage: 'Hired',
      appliedAt,
      timeline: [
        { stage: 'Applied', movedBy: userId, timestamp: appliedAt },
        { stage: 'Hired',   movedBy: userId, timestamp: hiredAt },
      ],
    });

    const result = await getTimeToHire(companyId);
    expect(result.length).toBeGreaterThan(0);
    // Expect approximately 15 days (20 - 5)
    expect(result[0].avgDays).toBeGreaterThan(10);
    expect(result[0].avgDays).toBeLessThan(20);
  });
});
