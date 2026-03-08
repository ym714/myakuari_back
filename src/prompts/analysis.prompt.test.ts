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
