import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { applicationService } from '../services/applicationService.js';

export const useMyApplications = () =>
  useQuery({
    queryKey: ['myApplications'],
    queryFn: () => applicationService.getMyApplications().then((r) => r.data.data.applications),
  });

export const useApplication = (id) =>
  useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationService.getApplication(id).then((r) => r.data.data.application),
    enabled: !!id,
  });

export const useJobApplications = (jobId, params) =>
  useQuery({
    queryKey: ['applications', jobId, params],
    queryFn: () => applicationService.getJobApplications(jobId, params).then((r) => r.data.data),
    enabled: !!jobId,
  });

export const useSubmitApplication = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: applicationService.submit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['myApplications'] }); toast.success('Application submitted!'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to submit application'),
  });
};

export const useMoveStage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage, status }) => applicationService.moveStage(id, stage, status),
    onSuccess: (_, vars) => { qc.invalidateQueries({ queryKey: ['applications'] }); qc.invalidateQueries({ queryKey: ['application', vars.id] }); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to move stage'),
  });
};

export const useAddNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }) => applicationService.addNote(id, content),
    onSuccess: (_, vars) => { qc.invalidateQueries({ queryKey: ['application', vars.id] }); toast.success('Note added'); },
  });
};
