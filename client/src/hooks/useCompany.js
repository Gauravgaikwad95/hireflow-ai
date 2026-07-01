import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import useAuthStore from '../store/authStore.js';

export const useMyCompany = () => {
  const { user } = useAuthStore();
  const companyId = user?.company?._id || user?.company;

  return useQuery({
    queryKey: ['company', companyId],
    queryFn: () =>
      api.get(`/companies/${companyId}`).then((r) => r.data.data.company),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateCompany = () => {
  const qc = useQueryClient();
  const { user, updateUser } = useAuthStore();

  return useMutation({
    mutationFn: (data) => api.put('/companies/me', data),
    onSuccess: (res) => {
      const companyId = user?.company?._id || user?.company;
      qc.invalidateQueries({ queryKey: ['company', companyId] });
      toast.success('Company updated');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Update failed'),
  });
};

export const useUpdatePipelineStages = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (stages) => api.patch('/companies/me/pipeline-stages', { stages }),
    onSuccess: () => {
      const companyId = user?.company?._id || user?.company;
      qc.invalidateQueries({ queryKey: ['company', companyId] });
      toast.success('Pipeline stages saved');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to update stages'),
  });
};

export const useInviteMember = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: ({ email, role }) => api.post('/companies/me/invite', { email, role }),
    onSuccess: () => {
      const companyId = user?.company?._id || user?.company;
      qc.invalidateQueries({ queryKey: ['company', companyId] });
      toast.success('Invitation sent');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Invite failed'),
  });
};

export const useCompanyUsers = () => {
  return useQuery({
    queryKey: ['companyUsers'],
    queryFn: () => api.get('/users/company').then((r) => r.data.data.users),
    staleTime: 2 * 60 * 1000,
  });
};
