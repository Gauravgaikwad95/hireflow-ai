import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../services/analyticsService.js';

export const useOverview = (period = '30') =>
  useQuery({
    queryKey: ['analytics', 'overview', period],
    queryFn: () => analyticsService.getOverview(period).then((r) => r.data.data.data),
    staleTime: 10 * 60 * 1000,
  });

export const useFunnel = (period = '30') =>
  useQuery({
    queryKey: ['analytics', 'funnel', period],
    queryFn: () => analyticsService.getFunnel(period).then((r) => r.data.data.data),
    staleTime: 10 * 60 * 1000,
  });

export const useTimeToHire = () =>
  useQuery({
    queryKey: ['analytics', 'time-to-hire'],
    queryFn: () => analyticsService.getTimeToHire().then((r) => r.data.data.data),
    staleTime: 15 * 60 * 1000,
  });

export const useSourceBreakdown = (period = '30') =>
  useQuery({
    queryKey: ['analytics', 'sources', period],
    queryFn: () => analyticsService.getSourceBreakdown(period).then((r) => r.data.data.data),
    staleTime: 10 * 60 * 1000,
  });

export const useApplicationsOverTime = (days = '30') =>
  useQuery({
    queryKey: ['analytics', 'over-time', days],
    queryFn: () => analyticsService.getApplicationsOverTime(days).then((r) => r.data.data.data),
    staleTime: 5 * 60 * 1000,
  });
