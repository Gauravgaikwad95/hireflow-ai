import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../services/api.js';

/** Current user's own profile */
export const useProfile = () =>
  useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get('/users/profile').then((r) => r.data.data.user),
    staleTime: 5 * 60 * 1000,
  });

/** Update own profile (name, email) */
export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.patch('/users/profile', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['me'] });
      toast.success('Profile updated');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Update failed'),
  });
};

/** Change own password */
export const useChangePassword = () =>
  useMutation({
    mutationFn: ({ currentPassword, newPassword }) =>
      api.patch('/users/password', { currentPassword, newPassword }),
    onSuccess: () => toast.success('Password changed successfully'),
    onError: (e) => toast.error(e.response?.data?.message || 'Password change failed'),
  });

/** Update own avatar after upload */
export const useUpdateAvatar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ avatarUrl, avatarPublicId }) =>
      api.patch('/users/avatar', { avatarUrl, avatarPublicId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['me'] });
      toast.success('Avatar updated');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Avatar update failed'),
  });
};

/** List all users in current company — admin only */
export const useCompanyUsers = () =>
  useQuery({
    queryKey: ['companyUsers'],
    queryFn: () => api.get('/users/company').then((r) => r.data.data.users),
    staleTime: 2 * 60 * 1000,
  });

/** Remove a user from the company — admin only */
export const useRemoveUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId) => api.delete(`/users/${userId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['companyUsers'] });
      toast.success('User removed from company');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Removal failed'),
  });
};
