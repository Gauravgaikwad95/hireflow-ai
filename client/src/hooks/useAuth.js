import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore.js';
import { authService } from '../services/authService.js';

export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authService.login,
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.accessToken);
      const user = data.data.user;
      if (['company_admin', 'recruiter', 'interviewer'].includes(user.role)) {
        navigate('/dashboard');
      } else {
        navigate('/jobs');
      }
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Login failed'),
  });
};

export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authService.register,
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.accessToken);
      navigate('/jobs');
      toast.success('Account created! Welcome to HireFlow.');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Registration failed'),
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      logout();
      qc.clear();
      navigate('/login');
    },
  });
};

export const useMe = () => {
  const { isAuthenticated, updateUser } = useAuthStore();
  return useQuery({
    queryKey: ['me'],
    queryFn: () => authService.getMe().then((r) => r.data.data.user),
    enabled: isAuthenticated,
    onSuccess: updateUser,
    staleTime: 5 * 60 * 1000,
  });
};
