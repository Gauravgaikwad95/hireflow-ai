import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import JobCard from '../../src/components/jobs/JobCard.jsx';

const mockJob = {
  _id: 'job123',
  title: 'Senior React Developer',
  type: 'full-time',
  mode: 'remote',
  location: 'San Francisco, CA',
  salaryMin: 140000,
  salaryMax: 180000,
  currency: 'USD',
  applicationCount: 24,
  skills: ['react', 'typescript', 'node.js', 'aws', 'docker'],
  createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  company: {
    _id: 'company123',
    name: 'Nexus Labs',
    logo: null,
    industry: 'Technology',
  },
};

const wrapper = ({ children }) => <MemoryRouter>{children}</MemoryRouter>;

describe('JobCard', () => {
  it('renders job title', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText('Senior React Developer')).toBeInTheDocument();
  });

  it('renders company name', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText('Nexus Labs')).toBeInTheDocument();
  });

  it('renders job type badge', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText('full time')).toBeInTheDocument();
  });

  it('renders work mode badge', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText('remote')).toBeInTheDocument();
  });

  it('renders salary range', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText(/140,000/)).toBeInTheDocument();
  });

  it('renders applicant count', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText(/24 applicants/)).toBeInTheDocument();
  });

  it('renders up to 4 skills as badges', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
    // 5th skill should be in overflow badge
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('links to correct job detail page', () => {
    render(<JobCard job={mockJob} />, { wrapper });
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/jobs/job123');
  });

  it('shows location in full mode', () => {
    render(<JobCard job={mockJob} compact={false} />, { wrapper });
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
  });

  it('hides location meta in compact mode', () => {
    render(<JobCard job={mockJob} compact={true} />, { wrapper });
    expect(screen.queryByText('San Francisco, CA')).not.toBeInTheDocument();
  });
});
