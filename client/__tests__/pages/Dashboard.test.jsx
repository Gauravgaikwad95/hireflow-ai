import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

// Mock hooks so Dashboard renders without a real API
vi.mock('../../src/hooks/useAnalytics.js', () => ({
  useOverview: () => ({
    data: {
      activeJobs: 5,
      totalApplications: 48,
      hired: 3,
      avgAiScore: 72,
      conversionRate: 6,
    },
    isLoading: false,
  }),
  useFunnel: () => ({
    data: [
      { stage: 'Applied', count: 48 },
      { stage: 'Screening', count: 30 },
      { stage: 'Shortlisted', count: 14 },
      { stage: 'Interview', count: 8 },
      { stage: 'Offer', count: 4 },
      { stage: 'Hired', count: 3 },
    ],
    isLoading: false,
  }),
}));

vi.mock('../../src/hooks/useJobs.js', () => ({
  useMyJobs: () => ({
    data: [
      { _id: '1', title: 'Frontend Developer', status: 'active', applicationCount: 12, createdAt: new Date().toISOString() },
      { _id: '2', title: 'Backend Engineer', status: 'active', applicationCount: 7, createdAt: new Date().toISOString() },
    ],
    isLoading: false,
  }),
}));

vi.mock('../../src/store/authStore.js', () => ({
  default: () => ({
    user: { name: 'Jane Recruiter', role: 'recruiter' },
    isAuthenticated: true,
  }),
}));

import Dashboard from '../../src/pages/dashboard/Dashboard.jsx';

function wrapper({ children }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Dashboard page', () => {
  it('renders the welcome heading', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByText(/Good morning/i)).toBeInTheDocument();
  });

  it('renders KPI cards with data', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByText('5')).toBeInTheDocument();  // active jobs
    expect(screen.getByText('48')).toBeInTheDocument(); // total applications
    expect(screen.getByText('3')).toBeInTheDocument();  // hired
  });

  it('renders the active jobs list', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
  });

  it('renders the Post a Job button', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByRole('link', { name: /post a job/i })).toBeInTheDocument();
  });

  it('renders Application Funnel chart section', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByText('Application Funnel')).toBeInTheDocument();
  });
});
