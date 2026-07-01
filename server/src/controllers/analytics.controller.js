import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getOverviewKPIs, getFunnelData, getTimeToHire } from '../services/analytics.service.js';

const getDateRange = (period = '30d') => {
  const end = new Date();
  const start = new Date();
  const days = parseInt(period) || 30;
  start.setDate(start.getDate() - days);
  return { startDate: start, endDate: end };
};

export const getOverview = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const { startDate, endDate } = getDateRange(period);
  const data = await getOverviewKPIs(req.user.companyId, startDate, endDate);
  return res.json(new ApiResponse(200, { data }));
});

export const getFunnel = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const { startDate, endDate } = getDateRange(period);
  const data = await getFunnelData(req.user.companyId, startDate, endDate);
  return res.json(new ApiResponse(200, { data }));
});

export const getTimeToHireData = asyncHandler(async (req, res) => {
  const data = await getTimeToHire(req.user.companyId);
  return res.json(new ApiResponse(200, { data }));
});

export const getSourceBreakdownData = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const { startDate, endDate } = getDateRange(period);
  const { getSourceBreakdown } = await import('../services/analytics.service.js');
  const data = await getSourceBreakdown(req.user.companyId, startDate, endDate);
  return res.json(new ApiResponse(200, { data }));
});

export const getApplicationsOverTimeData = asyncHandler(async (req, res) => {
  const { days = '30' } = req.query;
  const { getApplicationsOverTime } = await import('../services/analytics.service.js');
  const data = await getApplicationsOverTime(req.user.companyId, parseInt(days));
  return res.json(new ApiResponse(200, { data }));
});
