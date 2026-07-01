import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock aiService so no real HTTP calls
vi.mock('../../src/services/aiService.js', () => ({
  aiService: {
    screenApplication: vi.fn().mockResolvedValue({ data: { data: { result: { score: 80 } } } }),
  },
}));

import AIScreeningCard from '../../src/components/ai/AIScreeningCard.jsx';

const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrapper = ({ children }) => (
  <QueryClientProvider client={qc}>{children}</QueryClientProvider>
);

const baseApp = {
  _id: 'app_001',
  aiScore: 78,
  aiSummary: 'Strong candidate with solid React and TypeScript skills.',
  aiSkillsMatch: ['react', 'typescript', 'node.js'],
  aiMissingSkills: ['kubernetes'],
  aiScreenedAt: new Date().toISOString(),
};

describe('AIScreeningCard', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the fit score', () => {
    render(<AIScreeningCard application={baseApp} />, { wrapper });
    expect(screen.getByText('78/100')).toBeInTheDocument();
  });

  it('renders AI summary text', () => {
    render(<AIScreeningCard application={baseApp} />, { wrapper });
    expect(screen.getByText(/Strong candidate/i)).toBeInTheDocument();
  });

  it('renders matched skills', () => {
    render(<AIScreeningCard application={baseApp} />, { wrapper });
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('renders missing skills', () => {
    render(<AIScreeningCard application={baseApp} />, { wrapper });
    expect(screen.getByText('kubernetes')).toBeInTheDocument();
  });

  it('shows pending state when no aiScore', () => {
    const unscreened = { ...baseApp, aiScore: null, aiSummary: null };
    render(<AIScreeningCard application={unscreened} />, { wrapper });
    expect(screen.getByText(/AI screening pending/i)).toBeInTheDocument();
  });

  it('renders Re-screen button', () => {
    render(<AIScreeningCard application={baseApp} />, { wrapper });
    expect(screen.getByRole('button', { name: /re-screen/i })).toBeInTheDocument();
  });

  it('renders green badge for score >= 75', () => {
    render(<AIScreeningCard application={{ ...baseApp, aiScore: 80 }} />, { wrapper });
    // Score div should have green styling
    const scoreEl = screen.getByText('80/100');
    expect(scoreEl.className).toMatch(/green/);
  });

  it('renders yellow badge for score 50–74', () => {
    render(<AIScreeningCard application={{ ...baseApp, aiScore: 62 }} />, { wrapper });
    const scoreEl = screen.getByText('62/100');
    expect(scoreEl.className).toMatch(/yellow/);
  });

  it('renders red badge for score < 50', () => {
    render(<AIScreeningCard application={{ ...baseApp, aiScore: 35 }} />, { wrapper });
    const scoreEl = screen.getByText('35/100');
    expect(scoreEl.className).toMatch(/red/);
  });
});
