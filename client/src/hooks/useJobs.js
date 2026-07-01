import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService.js';

export const useJobs = (params) =>
  useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobService.getJobs(params).then((r) => r.data.data),
    staleTime: 2 * 60 * 1000,
  });

export const useJob = (id) =>
  useQuery({
    queryKey: ['job', id],
    queryFn: () => jobService.getJob(id).then((r) => r.data.data.job),
    enabled: !!id,
  });

export const useMyJobs = () =>
  useQuery({
    queryKey: ['myJobs'],
    queryFn: () => jobService.getMyJobs().then((r) => r.data.data.jobs),
  });

export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: jobService.createJob,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); qc.invalidateQueries({ queryKey: ['myJobs'] }); toast.success('Job created!'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to create job'),
  });
};

export const useUpdateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => jobService.updateJob(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); toast.success('Job updated!'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to update job'),
  });
};

export const useUpdateJobStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => jobService.updateJobStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); qc.invalidateQueries({ queryKey: ['myJobs'] }); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to update status'),
  });
};

export const useDeleteJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: jobService.deleteJob,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); qc.invalidateQueries({ queryKey: ['myJobs'] }); toast.success('Job deleted'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to delete job'),
  });
};
