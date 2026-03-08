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
  constructor(
    message: string,
    public service: string
  ) {
    super(message, 'EXTERNAL_API_ERROR', 502);
    this.name = 'ExternalAPIError';
  }
}
