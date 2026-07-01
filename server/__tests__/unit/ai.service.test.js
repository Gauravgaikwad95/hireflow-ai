import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the Gemini config before importing the service
vi.mock('../../src/config/gemini.js', () => ({
  getGeminiModel: vi.fn(),
}));

import { getGeminiModel } from '../../src/config/gemini.js';
import {
  screenResume,
  generateJobDescription,
  chatAboutCandidate,
  analyzeSkillsGap,
} from '../../src/services/ai.service.js';

const makeMockModel = (responseText) => ({
  generateContent: vi.fn().mockResolvedValue({
    response: { text: () => responseText },
  }),
});

describe('ai.service — screenResume', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns parsed AI screening result on success', async () => {
    const payload = {
      score: 85,
      summary: 'Strong candidate with solid React experience.',
      matchedSkills: ['react', 'typescript'],
      missingSkills: ['kubernetes'],
      strengths: ['5 years experience'],
      concerns: [],
    };
    getGeminiModel.mockReturnValue(makeMockModel(JSON.stringify(payload)));

    const result = await screenResume(
      'Frontend Engineer',
      'We build React apps.',
      ['3+ years React'],
      ['react', 'typescript', 'kubernetes'],
      'Experienced React developer, 5 years...'
    );

    expect(result.score).toBe(85);
    expect(result.matchedSkills).toContain('react');
    expect(result.missingSkills).toContain('kubernetes');
    expect(result.summary).toBeTruthy();
  });

  it('returns null score gracefully when Gemini is unavailable', async () => {
    getGeminiModel.mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('API quota exceeded')),
    });

    const result = await screenResume('Title', 'Desc', [], [], 'resume text');

    expect(result.score).toBeNull();
    expect(result.summary).toBe('AI screening unavailable at this time.');
    expect(result.matchedSkills).toEqual([]);
  });

  it('handles malformed JSON response gracefully', async () => {
    getGeminiModel.mockReturnValue(makeMockModel('not valid json at all'));

    const result = await screenResume('Title', 'Desc', [], [], 'resume text');
    expect(result.score).toBeNull();
  });
});

describe('ai.service — generateJobDescription', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns structured JD on success', async () => {
    const payload = {
      description: '## Senior React Developer\n\nWe are looking for...',
      requirements: ['5+ years React', 'TypeScript proficiency'],
      skills: ['react', 'typescript', 'node.js'],
    };
    getGeminiModel.mockReturnValue(makeMockModel(JSON.stringify(payload)));

    const result = await generateJobDescription('React dev with 5yrs exp', 'Senior React Developer');

    expect(result.description).toContain('React');
    expect(result.requirements).toHaveLength(2);
    expect(result.skills).toContain('react');
  });

  it('throws when Gemini fails', async () => {
    getGeminiModel.mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('Network error')),
    });

    await expect(generateJobDescription('brief', 'title')).rejects.toThrow(
      'Failed to generate job description'
    );
  });
});

describe('ai.service — chatAboutCandidate', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns AI response text', async () => {
    getGeminiModel.mockReturnValue(makeMockModel('This candidate looks like a strong fit.'));

    const answer = await chatAboutCandidate({ name: 'Jane', aiScore: 88 }, 'Is this a good fit?');
    expect(answer).toContain('strong fit');
  });

  it('throws on API failure', async () => {
    getGeminiModel.mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('Rate limit')),
    });

    await expect(chatAboutCandidate({}, 'Question?')).rejects.toThrow('AI chat unavailable');
  });
});

describe('ai.service — analyzeSkillsGap', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns skills gap analysis', async () => {
    const payload = { matched: ['react', 'node'], missing: ['docker'], percentage: 66 };
    getGeminiModel.mockReturnValue(makeMockModel(JSON.stringify(payload)));

    const result = await analyzeSkillsGap(['react', 'node', 'docker'], 'Resume with react and node...');
    expect(result.matched).toContain('react');
    expect(result.missing).toContain('docker');
    expect(result.percentage).toBe(66);
  });

  it('returns empty defaults on failure', async () => {
    getGeminiModel.mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('Fail')),
    });

    const result = await analyzeSkillsGap(['react'], 'resume text');
    expect(result.matched).toEqual([]);
    expect(result.percentage).toBe(0);
  });
});
