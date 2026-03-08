import { describe, it, expect, vi, beforeEach, beforeAll, afterEach, afterAll } from 'vitest';
import { LineService } from './line.service.js';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer();

describe('LineService', () => {
  let service: LineService;

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  beforeEach(() => {
    service = new LineService({
      channelAccessToken: 'test-token',
    });
  });

  it('should fetch message content', async () => {
    server.use(
      http.get('https://api-data.line.me/v2/bot/message/test-id/content', () => {
        return HttpResponse.text('Test file content', {
          headers: {
            'Content-Type': 'text/plain',
          },
        });
      })
    );

    const content = await service.getMessageContent('test-id');

    expect(content).toBe('Test file content');
  });

  it('should throw error when fetch fails', async () => {
    server.use(
      http.get('https://api-data.line.me/v2/bot/message/test-id/content', () => {
        return HttpResponse.error();
      })
    );

    await expect(service.getMessageContent('test-id')).rejects.toThrow(
      'ファイルの取得に失敗しました'
    );
  });

  it('should reply to user', async () => {
    const replySpy = vi.fn().mockResolvedValue({});

    service.messagingClient = {
      replyMessage: replySpy,
    } as any;

    await service.replyMessage('reply-token', 'test message');

    expect(replySpy).toHaveBeenCalledWith({
      replyToken: 'reply-token',
      messages: [{ type: 'text', text: 'test message' }],
    });
  });
});
