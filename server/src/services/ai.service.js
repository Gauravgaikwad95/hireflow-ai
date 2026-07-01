import { getGeminiModel } from '../config/gemini.js';

export const screenResume = async (jobTitle, jobDescription, requirements, skills, resumeText) => {
  try {
    const model = getGeminiModel('gemini-1.5-flash');
    const prompt = `You are an expert technical recruiter. Analyze this resume against the job requirements.

JOB TITLE: ${jobTitle}
JOB DESCRIPTION: ${jobDescription}
REQUIRED SKILLS: ${skills.join(', ')}
REQUIREMENTS: ${requirements.join('\n')}

RESUME TEXT:
${resumeText}

Respond ONLY with valid JSON (no markdown, no explanation):
{
  "score": <integer 0-100>,
  "summary": "<2-3 sentence objective assessment>",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3", "skill4"],
  "strengths": ["strength1", "strength2"],
  "concerns": ["concern1"]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI screening error:', error.message);
    return {
      score: null,
      summary: 'AI screening unavailable at this time.',
      matchedSkills: [],
      missingSkills: [],
      strengths: [],
      concerns: [],
    };
  }
};

export const generateJobDescription = async (brief, title) => {
  try {
    const model = getGeminiModel('gemini-1.5-flash');
    const prompt = `Generate a professional job description for: "${title}"
Brief: ${brief}

Return ONLY JSON:
{
  "description": "<full markdown job description>",
  "requirements": ["req1", "req2", "req3"],
  "skills": ["skill1", "skill2", "skill3"]
}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
  } catch {
    throw new Error('Failed to generate job description');
  }
};

export const chatAboutCandidate = async (candidateInfo, question) => {
  try {
    const model = getGeminiModel('gemini-1.5-flash');
    const prompt = `You are a recruitment assistant. Based on this candidate info, answer the recruiter's question concisely.

CANDIDATE: ${JSON.stringify(candidateInfo)}
QUESTION: ${question}

Respond in 2-4 sentences.`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    throw new Error('AI chat unavailable');
  }
};

export const analyzeSkillsGap = async (jobSkills, candidateText) => {
  try {
    const model = getGeminiModel('gemini-1.5-flash');
    const prompt = `Analyze skill gaps. Required: ${jobSkills.join(', ')}. Resume: ${candidateText.slice(0, 2000)}
Return JSON: {"matched": [], "missing": [], "percentage": <number>}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
  } catch {
    return { matched: [], missing: [], percentage: 0 };
  }
};
