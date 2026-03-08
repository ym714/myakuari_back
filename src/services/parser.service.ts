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
