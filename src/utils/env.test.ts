import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateEnv } from './env.js';

describe('validateEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return validated env when all required variables are set', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    const env = validateEnv();

    expect(env.LINE_CHANNEL_SECRET).toBe('test-secret');
    expect(env.LINE_CHANNEL_ACCESS_TOKEN).toBe('test-token');
    expect(env.ZAI_API_KEY).toBe('zai-key');
    expect(env.ZAI_API_BASE_URL).toBe('https://api.z.ai/v1');
  });

  it('should throw error when LINE_CHANNEL_SECRET is missing', () => {
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('Missing required env: LINE_CHANNEL_SECRET');
  });

  it('should throw error when LINE_CHANNEL_ACCESS_TOKEN is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('Missing required env: LINE_CHANNEL_ACCESS_TOKEN');
  });

  it('should throw error when ZAI_API_KEY is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('Missing required env: ZAI_API_KEY');
  });

  it('should throw error when ZAI_API_BASE_URL is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';

    expect(() => validateEnv()).toThrow('Missing required env: ZAI_API_BASE_URL');
  });

  it('should allow optional OPENAI_API_KEY', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';
    process.env.OPENAI_API_KEY = 'openai-key';

    const env = validateEnv();

    expect(env.OPENAI_API_KEY).toBe('openai-key');
  });

  it('should throw error when required env is empty string', () => {
    process.env.LINE_CHANNEL_SECRET = '';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('Missing required env: LINE_CHANNEL_SECRET');
  });

  it('should work without OPENAI_API_KEY when not set', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';
    delete process.env.OPENAI_API_KEY;

    const env = validateEnv();

    expect(env.OPENAI_API_KEY).toBeUndefined();
  });
});
