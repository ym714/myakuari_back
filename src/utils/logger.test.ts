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
