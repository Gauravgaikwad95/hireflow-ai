import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StageBadge, JobTypeBadge, AiScoreBadge } from '../../src/components/shared/Badge.jsx';

describe('StageBadge', () => {
  it('renders stage text', () => {
    render(<StageBadge stage="Shortlisted" />);
    expect(screen.getByText('Shortlisted')).toBeInTheDocument();
  });

  it('renders unknown stage with default class', () => {
    const { container } = render(<StageBadge stage="UnknownStage" />);
    expect(container.firstChild).toHaveClass('badge');
  });
});

describe('JobTypeBadge', () => {
  it('renders full-time correctly', () => {
    render(<JobTypeBadge type="full-time" />);
    expect(screen.getByText('full time')).toBeInTheDocument();
  });

  it('renders contract badge', () => {
    render(<JobTypeBadge type="contract" />);
    expect(screen.getByText('contract')).toBeInTheDocument();
  });
});

describe('AiScoreBadge', () => {
  it('shows not screened when null', () => {
    render(<AiScoreBadge score={null} />);
    expect(screen.getByText('Not screened')).toBeInTheDocument();
  });

  it('shows score when provided', () => {
    render(<AiScoreBadge score={82} />);
    expect(screen.getByText('AI 82/100')).toBeInTheDocument();
  });

  it('renders green badge for high scores', () => {
    const { container } = render(<AiScoreBadge score={80} />);
    expect(container.firstChild).toHaveClass('badge-green');
  });

  it('renders red badge for low scores', () => {
    const { container } = render(<AiScoreBadge score={30} />);
    expect(container.firstChild).toHaveClass('badge-red');
  });
});
