import { validateEnv } from '../src/utils/env.js';
import { LineService } from '../src/services/line.service.js';
import { AIService } from '../src/services/ai.service.js';
import { parseLineTextFile } from '../src/services/parser.service.js';
import { generateAnalysisPrompt } from '../src/prompts/analysis.prompt.js';
import { logger } from '../src/utils/logger.js';
import { middleware } from '@line/bot-sdk';
import type { LineWebhookRequestBody } from '../src/types/index.js';

const env = validateEnv();

const lineService = new LineService({
  channelAccessToken: env.LINE_CHANNEL_ACCESS_TOKEN,
});

const aiService = new AIService({
  apiKey: env.ZAI_API_KEY,
  baseURL: env.ZAI_API_BASE_URL,
});

const lineMiddleware = middleware({
  channelSecret: env.LINE_CHANNEL_SECRET,
});

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as LineWebhookRequestBody;
    const events = body.events;

    if (!events || events.length === 0) {
      return new Response('OK', { status: 200 });
    }

    for (const event of events) {
      if (event.type === 'message' && event.message?.type === 'file') {
        await handleFileMessage(event);
      }
    }

    return new Response('OK', { status: 200 });
  } catch (error) {
    logger.error('Webhook error', error);
    return new Response('Error', { status: 500 });
  }
}

async function handleFileMessage(event: any): Promise<void> {
  try {
    const { id: messageId, fileName, fileSize } = event.message;
    const { replyToken } = event;

    // Validate file type
    if (!fileName?.endsWith('.txt')) {
      await lineService.replyMessage(replyToken, 'テキストファイルのみ対応しています');
      return;
    }

    // Validate file size (10MB limit)
    if (fileSize && fileSize > 10 * 1024 * 1024) {
      await lineService.replyMessage(
        replyToken,
        'ファイルが大きすぎます（10MB以下にしてください）'
      );
      return;
    }

    // Fetch file content
    const fileContent = await lineService.getMessageContent(messageId);

    // Parse LINE text file
    const parsedData = parseLineTextFile(fileContent);

    // Generate AI prompt
    const prompt = generateAnalysisPrompt(fileContent);

    // Analyze with AI
    const analysisResult = await aiService.analyze(prompt);

    // Reply to user
    await lineService.replyMessage(replyToken, analysisResult);
  } catch (error) {
    logger.error('Error handling file message', error);
    await lineService.replyMessage(event.replyToken, '解析に失敗しました。もう一度お試しください');
  }
}
