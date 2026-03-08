import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIService } from './ai.service.js';
import type { AIServiceConfig } from '../types/index.js';

// Mock OpenAI module at the top level
vi.mock('openai', () => ({
  default: vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: vi.fn(),
      },
    },
  })),
}));

describe('AIService', () => {
  let service: AIService;
  let mockOpenAI: any;
  let MockOpenAI: any;

  const config: AIServiceConfig = {
    apiKey: 'test-key',
    baseURL: 'https://api.z.ai/v1',
    model: 'gpt-4o',
  };

  beforeEach(async () => {
    // Import the mocked OpenAI module
    const openaiModule = await import('openai');
    MockOpenAI = openaiModule.default;

    // Create a fresh mock instance
    mockOpenAI = {
      chat: {
        completions: {
          create: vi.fn(),
        },
      },
    };

    // Reset the mock and make it return our mock instance
    vi.clearAllMocks();
    MockOpenAI.mockReturnValue(mockOpenAI);
  });

  it('should analyze text and return result', async () => {
    mockOpenAI.chat.completions.create.mockResolvedValue({
      choices: [
        {
          message: {
            content: '**現在の関係フェーズ：**\n接触頻度増加期\n\n**温度感：**\n75/100',
          },
        },
      ],
    });

    service = new AIService(config);
    const result = await service.analyze('test prompt');

    expect(result).toContain('接触頻度増加期');
    expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'あなたは恋愛関係の専門家です。',
        },
        {
          role: 'user',
          content: 'test prompt',
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });
  });

  it('should throw error when API fails', async () => {
    mockOpenAI.chat.completions.create.mockRejectedValue(new Error('API Error'));

    service = new AIService(config);

    await expect(service.analyze('test')).rejects.toThrow('AI解析に失敗しました');
  });

  it('should use custom model when specified', async () => {
    mockOpenAI.chat.completions.create.mockResolvedValue({
      choices: [{ message: { content: 'test result' } }],
    });

    service = new AIService({ ...config, model: 'gpt-4-turbo' });
    await service.analyze('test');

    expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gpt-4-turbo',
      })
    );
  });
});
