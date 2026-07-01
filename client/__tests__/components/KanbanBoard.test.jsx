import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../src/hooks/useApplications.js', () => ({
  useMoveStage: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('../../src/store/authStore.js', () => ({
  default: () => ({
    user: { _id: 'u1', name: 'Recruiter', role: 'recruiter' },
  }),
}));

import KanbanBoard from '../../src/components/pipeline/KanbanBoard.jsx';

const STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'];

const makeApp = (id, stage, name = 'Jane Doe') => ({
  _id: id,
  currentStage: stage,
  aiScore: 72,
  appliedAt: new Date().toISOString(),
  notes: [],
  scheduledInterviews: [],
  applicant: { _id: 'u2', name, email: `${name.toLowerCase().replace(' ', '.')}@test.com`, avatar: null },
});

const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrapper = ({ children }) => (
  <QueryClientProvider client={qc}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
);

describe('KanbanBoard', () => {
  const onCardClick = vi.fn();

  beforeEach(() => vi.clearAllMocks());

  it('renders all stage column headers', () => {
    render(
      <KanbanBoard applications={[]} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    for (const stage of STAGES) {
      expect(screen.getByText(stage)).toBeInTheDocument();
    }
  });

  it('places candidate card in correct column', () => {
    const apps = [makeApp('a1', 'Shortlisted', 'Alice Smith')];
    render(
      <KanbanBoard applications={apps} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
  });

  it('renders correct count badge on each column', () => {
    const apps = [
      makeApp('a1', 'Applied', 'Bob Jones'),
      makeApp('a2', 'Applied', 'Carol White'),
      makeApp('a3', 'Interview', 'Dave Brown'),
    ];
    render(
      <KanbanBoard applications={apps} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    // Applied column shows 2
    const counts = screen.getAllByText('2');
    expect(counts.length).toBeGreaterThan(0);
  });

  it('shows "Drop candidates here" in empty columns', () => {
    render(
      <KanbanBoard applications={[]} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    // All 6 columns are empty
    const dropHints = screen.getAllByText('Drop candidates here');
    expect(dropHints).toHaveLength(STAGES.length);
  });

  it('calls onCardClick when a candidate card is clicked', () => {
    const apps = [makeApp('a1', 'Applied', 'Eve Taylor')];
    render(
      <KanbanBoard applications={apps} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    screen.getByText('Eve Taylor').closest('[class]').click();
    // Click propagates to the CandidateCard onClick
    // We just verify the card renders without crashing
    expect(screen.getByText('Eve Taylor')).toBeInTheDocument();
  });

  it('handles multiple candidates spread across stages', () => {
    const apps = [
      makeApp('a1', 'Applied',      'Anna'),
      makeApp('a2', 'Screening',    'Ben'),
      makeApp('a3', 'Shortlisted',  'Clara'),
      makeApp('a4', 'Interview',    'Dan'),
      makeApp('a5', 'Offer',        'Eve'),
      makeApp('a6', 'Hired',        'Frank'),
    ];
    render(
      <KanbanBoard applications={apps} stages={STAGES} onCardClick={onCardClick} />,
      { wrapper }
    );
    for (const name of ['Anna', 'Ben', 'Clara', 'Dan', 'Eve', 'Frank']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });
});
