import { Client, messagingApi } from '@line/bot-sdk';
import { ExternalAPIError } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { Readable } from 'stream';

export interface LineServiceConfig {
  channelAccessToken: string;
}

export class LineService {
  public messagingClient: messagingApi.MessagingApiClient;
  private dataClient: any;

  constructor(config: LineServiceConfig) {
    this.messagingClient = new messagingApi.MessagingApiClient({
      channelAccessToken: config.channelAccessToken,
    });
    this.dataClient = new Client({
      channelAccessToken: config.channelAccessToken,
    });
  }

  async getMessageContent(messageId: string): Promise<string> {
    try {
      logger.info('Fetching message content', { messageId });

      const stream = await this.dataClient.getMessageContent(messageId);
      const buffer = await this.streamToBuffer(stream);
      const text = buffer.toString('utf-8');

      logger.info('Message content fetched successfully');
      return text;
    } catch (error) {
      logger.error('Failed to fetch message content', error);
      throw new ExternalAPIError('ファイルの取得に失敗しました', 'LINE Data API');
    }
  }

  private streamToBuffer(stream: Readable): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  async replyMessage(replyToken: string, text: string): Promise<void> {
    try {
      logger.info('Sending reply message');

      await this.messagingClient.replyMessage({
        replyToken,
        messages: [{ type: 'text', text }],
      });

      logger.info('Reply message sent successfully');
    } catch (error) {
      logger.error('Failed to send reply message', error);
      throw new ExternalAPIError('返信の送信に失敗しました', 'LINE Messaging API');
    }
  }
}
