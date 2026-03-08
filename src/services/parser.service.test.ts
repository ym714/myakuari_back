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
