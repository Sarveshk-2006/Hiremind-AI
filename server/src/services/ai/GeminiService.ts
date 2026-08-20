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

    const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
    let lastError: Error | null = null;

    for (const modelName of models) {
      try {
        const model = client.getGenerativeModel({
          model: modelName,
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
        lastError = error as Error;
        logger.warn(`[GEMINI MODEL RETRY] Model ${modelName} failed: ${lastError.message}. Trying next model...`);
      }
    }

    logger.error(`[GEMINI ALL MODELS FAILED] ${(lastError as Error).message}`);
    throw new Error(`AI processing failed via Gemini service: ${(lastError as Error).message}`);
  }

  static async generateJsonAnalysis(prompt: string, resumeText: string): Promise<string> {
    const client = this.getClient();

    if (!client) {
      throw new Error('Gemini API key is not configured or set to dev placeholder. Please configure GEMINI_API_KEY in server/.env.');
    }

    const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
    let lastError: Error | null = null;

    for (const modelName of models) {
      try {
        const model = client.getGenerativeModel({
          model: modelName,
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
        lastError = error as Error;
        logger.warn(`[GEMINI MODEL RETRY] Model ${modelName} failed: ${lastError.message}. Trying next model...`);
      }
    }

    logger.error(`[GEMINI ALL MODELS FAILED] ${(lastError as Error).message}`);
    throw new Error(`AI processing failed via Gemini service: ${(lastError as Error).message}`);
  }
}
