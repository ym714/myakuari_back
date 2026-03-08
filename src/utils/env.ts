export interface Env {
  LINE_CHANNEL_SECRET: string;
  LINE_CHANNEL_ACCESS_TOKEN: string;
  ZAI_API_KEY: string;
  ZAI_API_BASE_URL: string;
  OPENAI_API_KEY?: string;
}

export function validateEnv(): Env {
  const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
  const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const ZAI_API_KEY = process.env.ZAI_API_KEY;
  const ZAI_API_BASE_URL = process.env.ZAI_API_BASE_URL;
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  if (!LINE_CHANNEL_SECRET || LINE_CHANNEL_SECRET.trim() === '') {
    throw new Error('Missing required env: LINE_CHANNEL_SECRET');
  }
  if (!LINE_CHANNEL_ACCESS_TOKEN || LINE_CHANNEL_ACCESS_TOKEN.trim() === '') {
    throw new Error('Missing required env: LINE_CHANNEL_ACCESS_TOKEN');
  }
  if (!ZAI_API_KEY || ZAI_API_KEY.trim() === '') {
    throw new Error('Missing required env: ZAI_API_KEY');
  }
  if (!ZAI_API_BASE_URL || ZAI_API_BASE_URL.trim() === '') {
    throw new Error('Missing required env: ZAI_API_BASE_URL');
  }

  return {
    LINE_CHANNEL_SECRET,
    LINE_CHANNEL_ACCESS_TOKEN,
    ZAI_API_KEY,
    ZAI_API_BASE_URL,
    OPENAI_API_KEY,
  };
}
