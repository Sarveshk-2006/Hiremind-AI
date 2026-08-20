import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

export class GeminiService {
  private static getClient(): GoogleGenerativeAI | null {
    const apiKey = env.geminiApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'dev_placeholder_gemini_key') {
      return null;
    }
    return new GoogleGenerativeAI(apiKey);
  }

  static isConfigured(): boolean {
    const apiKey = env.geminiApiKey || process.env.GEMINI_API_KEY;
    return !!apiKey && apiKey !== 'dev_placeholder_gemini_key';
  }

  static async generateJson(systemPrompt: string, userPrompt: string): Promise<Record<string, unknown>> {
    const client = this.getClient();

    if (!client) {
      throw new Error('Gemini API key is not configured or set to dev placeholder. Please configure GEMINI_API_KEY in server/.env.');
    }

    try {
      const model = client.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const fullPrompt = `${systemPrompt}\n\n=== INPUT ===\n${userPrompt}`;
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();
      return JSON.parse(text);
    } catch (error) {
      logger.error(`[GEMINI ERROR] ${(error as Error).message}`);
      throw new Error(`AI processing failed via Gemini service: ${(error as Error).message}`);
    }
  }

  static async generateJsonAnalysis(prompt: string, resumeText: string): Promise<string> {
    const client = this.getClient();

    if (!client) {
      throw new Error('Gemini API key is not configured or set to dev placeholder. Please configure GEMINI_API_KEY in server/.env.');
    }

    try {
      const model = client.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const fullPrompt = `${prompt}\n\n=== RESUME TEXT START ===\n${resumeText}\n=== RESUME TEXT END ===`;
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      logger.error(`[GEMINI ERROR] ${(error as Error).message}`);
      throw new Error(`AI processing failed via Gemini service: ${(error as Error).message}`);
    }
  }
}
