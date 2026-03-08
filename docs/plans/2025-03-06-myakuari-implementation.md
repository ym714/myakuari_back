# 脈アリ Phase 1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** LINEトーク履歴解析ボットを構築し、AIによる関係性分析を実現する

**Architecture:** Vercel Serverless Functionsを使用した3層構造。LINE Messaging APIからWebhookを受け取り、LINE Data APIでファイルを取得、z.ai API（OpenAI互換）で解析してLINEに返信。

**Tech Stack:** Node.js, TypeScript, pnpm, Vercel, Vitest, LINE Messaging API/Data API, z.ai API (OpenAI compatible)

---

## Task 1: プロジェクト初期化

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.eslintrc.json`
- Create: `.prettierrc`
- Create: `.gitignore`
- Create: `vitest.config.ts`

**Step 1: Create package.json**

```bash
pnpm init
```

Edit `package.json`:

```json
{
  "name": "myakuari-line-bot",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vercel dev",
    "build": "tsc",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint . --ext .ts,.tsx",
    "format": "prettier --write ."
  },
  "dependencies": {
    "@line/bot-sdk": "^8.3.0",
    "openai": "^4.28.0"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "@vercel/node": "^3.0.0",
    "eslint": "^8.56.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-prettier": "^5.1.0",
    "msw": "^2.2.0",
    "prettier": "^3.2.0",
    "typescript": "^5.3.0",
    "vitest": "^1.2.0"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "types": ["node"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Create .eslintrc.json**

```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "plugins": ["@typescript-eslint", "prettier"],
  "parserOptions": {
    "ecmaVersion": 2022,
    "sourceType": "module"
  },
  "rules": {
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

**Step 4: Create .prettierrc**

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

**Step 5: Create .gitignore**

```
node_modules/
dist/
.vercel/
.env
.env.local
*.log
.DS_Store
coverage/
```

**Step 6: Create vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
  },
});
```

**Step 7: Install dependencies**

```bash
pnpm install
```

**Step 8: Verify TypeScript compiles**

```bash
pnpm run build
```

Expected: No errors

**Step 9: Commit**

```bash
git add .
git commit -m "feat: initialize project with TypeScript, ESLint, Prettier, Vitest"
```

---

## Task 2: 環境変数バリデーション

**Files:**
- Create: `src/utils/env.ts`
- Create: `src/utils/env.test.ts`

**Step 1: Write the failing test**

Create `src/utils/env.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateEnv } from './env.js';

describe('validateEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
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

    expect(() => validateEnv()).toThrow('LINE_CHANNEL_SECRET');
  });

  it('should throw error when LINE_CHANNEL_ACCESS_TOKEN is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.ZAI_API_KEY = 'zai-key';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('LINE_CHANNEL_ACCESS_TOKEN');
  });

  it('should throw error when ZAI_API_KEY is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_BASE_URL = 'https://api.z.ai/v1';

    expect(() => validateEnv()).toThrow('ZAI_API_KEY');
  });

  it('should throw error when ZAI_API_BASE_URL is missing', () => {
    process.env.LINE_CHANNEL_SECRET = 'test-secret';
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'test-token';
    process.env.ZAI_API_KEY = 'zai-key';

    expect(() => validateEnv()).toThrow('ZAI_API_BASE_URL');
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
});
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/utils/env.test.ts
```

Expected: FAIL with "Cannot find module './env.js'"

**Step 3: Write minimal implementation**

Create `src/utils/env.ts`:

```typescript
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

  if (!LINE_CHANNEL_SECRET) {
    throw new Error('Missing required env: LINE_CHANNEL_SECRET');
  }
  if (!LINE_CHANNEL_ACCESS_TOKEN) {
    throw new Error('Missing required env: LINE_CHANNEL_ACCESS_TOKEN');
  }
  if (!ZAI_API_KEY) {
    throw new Error('Missing required env: ZAI_API_KEY');
  }
  if (!ZAI_API_BASE_URL) {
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
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/utils/env.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/utils/
git commit -m "feat: add environment variable validation"
```

---

## Task 3: ログユーティリティ

**Files:**
- Create: `src/utils/logger.ts`
- Create: `src/utils/logger.test.ts`

**Step 1: Write the failing test**

Create `src/utils/logger.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { logger } from './logger.js';

describe('logger', () => {
  it('should log info message', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('test message');
    expect(consoleSpy).toHaveBeenCalledWith('[INFO]', expect.any(String), 'test message');
    consoleSpy.mockRestore();
  });

  it('should log error message', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    logger.error('test error');
    expect(consoleSpy).toHaveBeenCalledWith('[ERROR]', expect.any(String), 'test error');
    consoleSpy.mockRestore();
  });

  it('should include timestamp in logs', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('test');
    const logCall = consoleSpy.mock.calls[0];
    expect(logCall[1]).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    consoleSpy.mockRestore();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/utils/logger.test.ts
```

Expected: FAIL with "Cannot find module './logger.js'"

**Step 3: Write minimal implementation**

Create `src/utils/logger.ts`:

```typescript
export const logger = {
  info: (message: string, ...args: unknown[]) => {
    console.log('[INFO]', new Date().toISOString(), message, ...args);
  },
  error: (message: string, ...args: unknown[]) => {
    console.error('[ERROR]', new Date().toISOString(), message, ...args);
  },
  warn: (message: string, ...args: unknown[]) => {
    console.warn('[WARN]', new Date().toISOString(), message, ...args);
  },
};
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/utils/logger.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/utils/logger.ts src/utils/logger.test.ts
git commit -m "feat: add logger utility"
```

---

## Task 4: TypeScript型定義

**Files:**
- Create: `src/types/index.ts`

**Step 1: Create type definitions**

Create `src/types/index.ts`:

```typescript
// LINE Messaging API Types
export interface LineEvent {
  type: string;
  replyToken: string;
  timestamp: number;
  source: {
    type: 'user' | 'group' | 'room';
    userId?: string;
    groupId?: string;
    roomId?: string;
  };
  message?: {
    id: string;
    type: string;
    fileName?: string;
    fileSize?: number;
  };
}

export interface LineWebhookRequestBody {
  destination: string;
  events: LineEvent[];
}

// LINE Message Content Types
export interface LineTextFileContent {
  messages: LineMessage[];
}

export interface LineMessage {
  timestamp: string;
  sender: string;
  content: string;
}

// AI Service Types
export interface AIAnalysisResult {
  phase: string;
  temperature: string;
  nextAction: string;
  ngAction: string;
}

export interface AIServiceConfig {
  apiKey: string;
  baseURL: string;
  model?: string;
}

// Error Types
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class ExternalAPIError extends AppError {
  constructor(message: string, public service: string) {
    super(message, 'EXTERNAL_API_ERROR', 502);
    this.name = 'ExternalAPIError';
  }
}
```

**Step 2: Verify TypeScript compiles**

```bash
pnpm run build
```

Expected: No errors

**Step 3: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript type definitions"
```

---

## Task 5: LINEテキストファイルパーサー

**Files:**
- Create: `src/services/parser.service.ts`
- Create: `src/services/parser.service.test.ts`

**Step 1: Write the failing test**

Create `src/services/parser.service.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { parseLineTextFile } from './parser.service.js';
import type { LineMessage } from '../types/index.js';

describe('parseLineTextFile', () => {
  it('should parse standard LINE export format', () => {
    const input = `2025-01-15 10:30:00	山田太郎	おはよう！
2025-01-15 10:31:30	私	おはようございます！
2025-01-15 12:00:00	山田太郎	昼ごはん食べた？`;

    const result = parseLineTextFile(input);

    expect(result.messages).toHaveLength(3);
    expect(result.messages[0]).toEqual({
      timestamp: '2025-01-15 10:30:00',
      sender: '山田太郎',
      content: 'おはよう！',
    });
    expect(result.messages[1]).toEqual({
      timestamp: '2025-01-15 10:31:30',
      sender: '私',
      content: 'おはようございます！',
    });
  });

  it('should handle empty lines', () => {
    const input = `2025-01-15 10:30:00	山田太郎	おはよう！

2025-01-15 10:31:30	私	おはようございます！`;

    const result = parseLineTextFile(input);

    expect(result.messages).toHaveLength(2);
  });

  it('should handle messages with tabs in content', () => {
    const input = `2025-01-15 10:30:00	山田太郎	こんにちは\t元気？`;

    const result = parseLineTextFile(input);

    expect(result.messages).toHaveLength(1);
    expect(result.messages[0].content).toBe('こんにちは\t元気？');
  });

  it('should return empty array for empty input', () => {
    const result = parseLineTextFile('');
    expect(result.messages).toHaveLength(0);
  });

  it('should calculate message count', () => {
    const input = `2025-01-15 10:30:00	山田太郎	おはよう！
2025-01-15 10:31:30	私	おはようございます！`;

    const result = parseLineTextFile(input);
    expect(result.messageCount).toBe(2);
  });

  it('should identify unique senders', () => {
    const input = `2025-01-15 10:30:00	山田太郎	おはよう！
2025-01-15 10:31:30	私	おはようございます！
2025-01-15 12:00:00	山田太郎	昼ごはん食べた？`;

    const result = parseLineTextFile(input);
    expect(result.uniqueSenders).toEqual(['山田太郎', '私']);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/services/parser.service.test.ts
```

Expected: FAIL with "Cannot find module './parser.service.js'"

**Step 3: Write minimal implementation**

Create `src/services/parser.service.ts`:

```typescript
import type { LineMessage } from '../types/index.js';

export interface ParsedLineTextFile {
  messages: LineMessage[];
  messageCount: number;
  uniqueSenders: string[];
}

export function parseLineTextFile(text: string): ParsedLineTextFile {
  const lines = text.split('\n').filter((line) => line.trim());

  const messages: LineMessage[] = [];
  const senders = new Set<string>();

  for (const line of lines) {
    // Split by first two tabs (timestamp, sender, content)
    const firstTabIndex = line.indexOf('\t');
    if (firstTabIndex === -1) continue;

    const secondTabIndex = line.indexOf('\t', firstTabIndex + 1);
    if (secondTabIndex === -1) continue;

    const timestamp = line.substring(0, firstTabIndex);
    const sender = line.substring(firstTabIndex + 1, secondTabIndex);
    const content = line.substring(secondTabIndex + 1);

    messages.push({ timestamp, sender, content });
    senders.add(sender);
  }

  return {
    messages,
    messageCount: messages.length,
    uniqueSenders: Array.from(senders),
  };
}
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/services/parser.service.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/services/parser.service.ts src/services/parser.service.test.ts
git commit -m "feat: add LINE text file parser"
```

---

## Task 6: AIプロンプト定義

**Files:**
- Create: `src/prompts/analysis.prompt.ts`
- Create: `src/prompts/analysis.prompt.test.ts`

**Step 1: Write the failing test**

Create `src/prompts/analysis.prompt.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { generateAnalysisPrompt } from './analysis.prompt.js';

describe('generateAnalysisPrompt', () => {
  it('should generate prompt with line text data', () => {
    const lineText = `2025-01-15 10:30:00	山田太郎	おはよう！
2025-01-15 10:31:30	私	おはようございます！`;

    const prompt = generateAnalysisPrompt(lineText);

    expect(prompt).toContain('あなたは恋愛関係の専門家です');
    expect(prompt).toContain('LINEのトーク履歴を分析');
    expect(prompt).toContain(lineText);
  });

  it('should include output format instructions', () => {
    const prompt = generateAnalysisPrompt('test');

    expect(prompt).toContain('現在の関係フェーズ');
    expect(prompt).toContain('温度感');
    expect(prompt).toContain('次の一手');
    expect(prompt).toContain('NG行動');
  });

  it('should explain LINE export format', () => {
    const prompt = generateAnalysisPrompt('test');

    expect(prompt).toContain('タブ区切り形式');
    expect(prompt).toContain('時間\t送信者名\tメッセージ');
  });

  it('should emphasize timestamp metadata', () => {
    const prompt = generateAnalysisPrompt('test');

    expect(prompt).toContain('タイムスタンプ');
    expect(prompt).toContain('返信間隔');
    expect(prompt).toContain('発話の偏り');
  });
});
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/prompts/analysis.prompt.test.ts
```

Expected: FAIL with "Cannot find module './analysis.prompt.js'"

**Step 3: Write minimal implementation**

Create `src/prompts/analysis.prompt.ts`:

```typescript
export function generateAnalysisPrompt(lineText: string): string {
  return `あなたは恋愛関係の専門家です。以下のLINEトーク履歴を分析し、二人の関係性を診断してください。

## 入力データフォーマット
テキストは以下のタブ区切り形式です：
時間\t送信者名\tメッセージ

例：2025-01-15 10:30:00	山田太郎	おはよう！

## 分析のポイント
特に以下のタイムスタンプのメタデータを重視してください：
- 返信間隔の変化（急に短くなった/長くなった）
- どちらから会話を始めているか（発話の偏り）
- 深夜帯か日中かの傾向
- 未読期間の有無と長さ

## 出力形式
以下の形式で出力してください。余計な挨拶は不要です。

---

**現在の関係フェーズ：**
[関係性の段階を説明]

**温度感：**
[相手の関心度を0-100で評価とその理由]

**次の一手：**
[具体的にすべきアクション]

**NG行動：**
[絶対に避けるべき行動]

---

## トーク履歴
${lineText}`;
}
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/prompts/analysis.prompt.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/prompts/analysis.prompt.ts src/prompts/analysis.prompt.test.ts
git commit -m "feat: add AI analysis prompt generator"
```

---

## Task 7: AIサービス

**Files:**
- Create: `src/services/ai.service.ts`
- Create: `src/services/ai.service.test.ts`

**Step 1: Write the failing test**

Create `src/services/ai.service.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIService } from './ai.service.js';
import type { AIServiceConfig } from '../types/index.js';

describe('AIService', () => {
  let service: AIService;
  let mockOpenAI: any;

  const config: AIServiceConfig = {
    apiKey: 'test-key',
    baseURL: 'https://api.z.ai/v1',
    model: 'gpt-4o',
  };

  beforeEach(() => {
    // Mock OpenAI
    mockOpenAI = {
      chat: {
        completions: {
          create: vi.fn(),
        },
      },
    };
    vi.doMock('openai', () => ({ default: vi.fn(() => mockOpenAI) }));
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
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/services/ai.service.test.ts
```

Expected: FAIL with "Cannot find module './ai.service.js'"

**Step 3: Write minimal implementation**

Create `src/services/ai.service.ts`:

```typescript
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
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/services/ai.service.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/services/ai.service.ts src/services/ai.service.test.ts
git commit -m "feat: add AI service"
```

---

## Task 8: LINEサービス

**Files:**
- Create: `src/services/line.service.ts`
- Create: `src/services/line.service.test.ts`

**Step 1: Write the failing test**

Create `src/services/line.service.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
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
```

**Step 2: Run test to verify it fails**

```bash
pnpm test src/services/line.service.test.ts
```

Expected: FAIL with "Cannot find module './line.service.js'"

**Step 3: Write minimal implementation**

Create `src/services/line.service.ts`:

```typescript
import { Client, messagingApi } from '@line/bot-sdk';
import type { ExternalAPIError } from '../types/index.js';
import { logger } from '../utils/logger.js';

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
      const buffer = await stream.arrayBuffer();
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(buffer);

      logger.info('Message content fetched successfully');
      return text;
    } catch (error) {
      logger.error('Failed to fetch message content', error);
      throw new ExternalAPIError('ファイルの取得に失敗しました', 'LINE Data API');
    }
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
```

**Step 4: Run test to verify it passes**

```bash
pnpm test src/services/line.service.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/services/line.service.ts src/services/line.service.test.ts
git commit -m "feat: add LINE service"
```

---

## Task 9: Vercel Serverless Function - Webhook

**Files:**
- Create: `api/webhook.ts`
- Create: `tests/integration/webhook.test.ts`

**Step 1: Write the failing test**

Create `tests/integration/webhook.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '../../api/webhook';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer();

describe('POST /api/webhook', () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  beforeEach(() => {
    vi.stubEnv('LINE_CHANNEL_SECRET', 'test-secret');
    vi.stubEnv('LINE_CHANNEL_ACCESS_TOKEN', 'test-token');
    vi.stubEnv('ZAI_API_KEY', 'zai-key');
    vi.stubEnv('ZAI_API_BASE_URL', 'https://api.z.ai/v1');
  });

  it('should handle file message event', async () => {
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

    const response = await POST(request as any);

    expect(response.status).toBe(200);
  });

  it('should reject non-file messages', async () => {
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

    const response = await POST(request as any);

    expect(response.status).toBe(200);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
pnpm test tests/integration/webhook.test.ts
```

Expected: FAIL with "Cannot find module '../../api/webhook'"

**Step 3: Write minimal implementation**

Create `api/webhook.ts`:

```typescript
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
    const { messageId, fileName, fileSize } = event.message;
    const { replyToken } = event;

    // Validate file type
    if (!fileName?.endsWith('.txt')) {
      await lineService.replyMessage(replyToken, 'テキストファイルのみ対応しています');
      return;
    }

    // Validate file size (10MB limit)
    if (fileSize && fileSize > 10 * 1024 * 1024) {
      await lineService.replyMessage(replyToken, 'ファイルが大きすぎます（10MB以下にしてください）');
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
    await lineService.replyMessage(
      event.replyToken,
      '解析に失敗しました。もう一度お試しください'
    );
  }
}
```

**Step 4: Run test to verify it passes**

```bash
pnpm test tests/integration/webhook.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add api/webhook.ts tests/integration/webhook.test.ts
git commit -m "feat: add webhook endpoint"
```

---

## Task 10: Vercel設定

**Files:**
- Create: `vercel.json`

**Step 1: Create Vercel configuration**

Create `vercel.json`:

```json
{
  "functions": {
    "api/**/*.ts": {
      "runtime": "nodejs20.x",
      "memory": 1024,
      "maxDuration": 60
    }
  },
  "env": {
    "LINE_CHANNEL_SECRET": "@line_channel_secret",
    "LINE_CHANNEL_ACCESS_TOKEN": "@line_channel_access_token",
    "ZAI_API_KEY": "@zai_api_key",
    "ZAI_API_BASE_URL": "@zai_api_base_url",
    "OPENAI_API_KEY": "@openai_api_key"
  }
}
```

**Step 2: Commit**

```bash
git add vercel.json
git commit -m "feat: add Vercel configuration"
```

---

## Task 11: READMEとドキュメント

**Files:**
- Create: `README.md`

**Step 1: Create README**

Create `README.md`:

```markdown
# 脈アリ - LINEトーク履歴解析ボット

LINEのトーク履歴をAIが分析し、関係性を診断するボットです。

## 機能

- LINEトーク履歴の.txtファイルをアップロードして解析
- AIによる関係フェーズ、温度感、次の一手の診断
- 簡単な操作で即座に分析結果を取得

## 技術スタック

- Node.js + TypeScript
- Vercel (Serverless Functions)
- LINE Messaging API / Data API
- z.ai API (OpenAI互換)

## セットアップ

### 1. 環境変数の設定

Vercelダッシュボードで以下の環境変数を設定：

- `LINE_CHANNEL_SECRET`
- `LINE_CHANNEL_ACCESS_TOKEN`
- `ZAI_API_KEY`
- `ZAI_API_BASE_URL`
- `OPENAI_API_KEY` (オプション)

### 2. デプロイ

\`\`\`bash
pnpm install
pnpm run build
vercel deploy
\`\`\`

### 3. LINE Developers設定

1. デプロイ後のWebhook URLを取得
2. LINE DevelopersコンソールでWebhook URLを登録
3. 検証を実行

## 開発

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

## テスト

\`\`\`bash
pnpm test
\`\`\`

## ライセンス

MIT
```

**Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README"
```

---

## Task 12: 最終テストと確認

**Step 1: Run all tests**

```bash
pnpm test
```

Expected: All tests pass

**Step 2: TypeScript compilation check**

```bash
pnpm run build
```

Expected: No errors

**Step 3: Lint check**

```bash
pnpm run lint
```

Expected: No errors

**Step 4: Format check**

```bash
pnpm run format
```

Expected: Files formatted

**Step 5: Final commit**

```bash
git add .
git commit -m "chore: final project setup and verification"
```

---

## 次のステップ

実装計画が完了しました。以下のいずれかの方法で実装を進めることができます：

1. **Subagent-Driven (このセッション)** - 私が各タスクごとに新しいサブエージェントを起動し、タスク間でレビューを行いながら高速に反復開発
2. **Parallel Session (別セッション)** - 別のセッションでexecuting-plansスキルを使用してバッチ実行

どちらのアプローチで進めますか？
