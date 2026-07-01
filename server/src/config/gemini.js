import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

export const getGemini = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

export const getGeminiModel = (modelName = 'gemini-1.5-flash') => {
  const ai = getGemini();
  if (!ai) throw new Error('Gemini API key not configured');
  return ai.getGenerativeModel({ model: modelName });
};
