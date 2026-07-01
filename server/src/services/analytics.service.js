import Application from '../models/Application.model.js';
import Job from '../models/Job.model.js';
import mongoose from 'mongoose';

export const getOverviewKPIs = async (companyId, startDate, endDate) => {
  const match = {
    company: new mongoose.Types.ObjectId(companyId),
    createdAt: { $gte: startDate, $lte: endDate },
  };

  const [appStats, jobStats] = await Promise.all([
    Application.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          hired: { $sum: { $cond: [{ $eq: ['$status', 'hired'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
          avgScore: { $avg: '$aiScore' },
        },
      },
    ]),
    Job.aggregate([
      { $match: { company: new mongoose.Types.ObjectId(companyId), status: 'active' } },
      { $count: 'activeJobs' },
    ]),
  ]);

  return {
    totalApplications: appStats[0]?.total || 0,
    hired: appStats[0]?.hired || 0,
    rejected: appStats[0]?.rejected || 0,
    avgAiScore: Math.round(appStats[0]?.avgScore || 0),
    activeJobs: jobStats[0]?.activeJobs || 0,
    conversionRate: appStats[0]?.total
      ? Math.round((appStats[0].hired / appStats[0].total) * 100)
      : 0,
  };
};

export const getFunnelData = async (companyId, startDate, endDate) => {
  const stageOrder = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'];
  const results = await Application.aggregate([
    {
      $match: {
        company: new mongoose.Types.ObjectId(companyId),
        createdAt: { $gte: startDate, $lte: endDate },
      },
    },
    { $group: { _id: '$currentStage', count: { $sum: 1 } } },
  ]);

  const map = Object.fromEntries(results.map((r) => [r._id, r.count]));
  return stageOrder.map((stage) => ({ stage, count: map[stage] || 0 }));
};

export const getTimeToHire = async (companyId) => {
  const results = await Application.aggregate([
    {
      $match: {
        company: new mongoose.Types.ObjectId(companyId),
        status: 'hired',
        'timeline.0': { $exists: true },
      },
    },
    {
      $project: {
        daysToHire: {
          $divide: [
            { $subtract: [{ $arrayElemAt: ['$timeline.timestamp', -1] }, '$appliedAt'] },
            1000 * 60 * 60 * 24,
          ],
        },
        month: { $dateToString: { format: '%Y-%m', date: '$appliedAt' } },
      },
    },
    { $group: { _id: '$month', avgDays: { $avg: '$daysToHire' } } },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);

  return results.map((r) => ({ month: r._id, avgDays: Math.round(r.avgDays) }));
};

export const getSourceBreakdown = async (companyId, startDate, endDate) => {
  const results = await Application.aggregate([
    {
      $match: {
        company: new mongoose.Types.ObjectId(companyId),
        createdAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $addFields: {
        source: {
          $switch: {
            branches: [
              { case: { $regexMatch: { input: { $ifNull: ['$linkedinUrl', ''] }, regex: /linkedin/ } }, then: 'LinkedIn' },
              { case: { $regexMatch: { input: { $ifNull: ['$portfolioUrl', ''] }, regex: /github/ } },   then: 'GitHub' },
              { case: { $gt: ['$coverLetter', null] }, then: 'Direct' },
            ],
            default: 'Other',
          },
        },
      },
    },
    { $group: { _id: '$source', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  return results.map((r) => ({ source: r._id, count: r.count }));
};

export const getApplicationsOverTime = async (companyId, days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const results = await Application.aggregate([
    {
      $match: {
        company: new mongoose.Types.ObjectId(companyId),
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Fill gaps so the chart is continuous
  const map = Object.fromEntries(results.map((r) => [r._id, r.count]));
  const filled = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    filled.push({ date: key, count: map[key] || 0 });
  }
  return filled;
};
