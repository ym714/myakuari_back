import { describe, it, expect, vi, beforeAll, afterEach, afterAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer();

describe('POST /api/webhook', () => {
  beforeAll(() => {
    server.listen();

    // Set environment variables before module load
    vi.stubEnv('LINE_CHANNEL_SECRET', 'test-secret');
    vi.stubEnv('LINE_CHANNEL_ACCESS_TOKEN', 'test-token');
    vi.stubEnv('ZAI_API_KEY', 'zai-key');
    vi.stubEnv('ZAI_API_BASE_URL', 'https://api.z.ai/v1');
  });

  afterEach(() => server.resetHandlers());

  afterAll(() => server.close());

  it('should handle file message event', async () => {
    // Dynamic import to ensure env vars are set first
    const { POST } = await import('../../api/webhook');
    server.use(
      http.get('https://api-data.line.me/v2/bot/message/msg123/content', () => {
        return HttpResponse.text('2025-01-15 10:30:00	山田太郎	おはよう！', {
          headers: { 'Content-Type': 'text/plain' },
        });
      }),
      http.post('https://api.z.ai/v1/chat/completions', () => {
        return HttpResponse.json({
          choices: [{ message: { content: '分析結果です' } }],
        });
      }),
      http.post('https://api.line.me/v2/bot/message/reply', () => {
        return HttpResponse.json({});
      })
    );

    const requestBody = {
      events: [
        {
          type: 'message',
          replyToken: 'reply-token',
          timestamp: 1705299000000,
          source: { type: 'user' as const, userId: 'user123' },
          message: {
            id: 'msg123',
            type: 'file',
            fileName: 'chat.txt',
            fileSize: 1000,
          },
        },
      ],
    };

    const request = new Request('https://example.com/api/webhook', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request as any);

    expect(response.status).toBe(200);
  });

  it('should reject non-file messages', async () => {
    // Dynamic import to ensure env vars are set first
    const { POST } = await import('../../api/webhook');

    const requestBody = {
      events: [
        {
          type: 'message',
          replyToken: 'reply-token',
          timestamp: 1705299000000,
          source: { type: 'user' as const, userId: 'user123' },
          message: {
            id: 'msg123',
            type: 'text',
            text: 'hello',
          },
        },
      ],
    };

    const request = new Request('https://example.com/api/webhook', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request as any);

    expect(response.status).toBe(200);
  });
});
