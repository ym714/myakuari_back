import OpenAI from 'openai';
import type { AIServiceConfig } from '../types/index.js';
import { ExternalAPIError } from '../types/index.js';
import { logger } from '../utils/logger.js';

export class AIService {
  private client: OpenAI;
  private model: string;

  constructor(config: AIServiceConfig) {
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });
    this.model = config.model || 'gpt-4o';
  }

  async analyze(prompt: string): Promise<string> {
    try {
      logger.info('Starting AI analysis');

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'あなたは恋愛関係の専門家です。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from AI');
      }

      logger.info('AI analysis completed');
      return content;
    } catch (error) {
      logger.error('AI analysis failed', error);
      throw new ExternalAPIError('AI解析に失敗しました', 'AI');
    }
  }
}
