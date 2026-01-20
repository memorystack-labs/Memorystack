/**
 * Error Classes Unit Tests
 */

import {
  MemoryStackError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  NetworkError,
} from '../src/errors';

describe('Error Classes', () => {
  describe('MemoryStackError', () => {
    it('should create error with message', () => {
      const error = new MemoryStackError('Test error');
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBeUndefined();
      expect(error.details).toBeUndefined();
    });

    it('should create error with status code and details', () => {
      const error = new MemoryStackError('Test error', 500, { field: 'value' });
      expect(error.statusCode).toBe(500);
      expect(error.details).toEqual({ field: 'value' });
    });
  });

  describe('AuthenticationError', () => {
    it('should create authentication error', () => {
      const error = new AuthenticationError('Invalid API key');
      expect(error).toBeInstanceOf(MemoryStackError);
      expect(error.message).toBe('Invalid API key');
    });
  });

  describe('RateLimitError', () => {
    it('should create rate limit error with headers', () => {
      const error = new RateLimitError(
        'Rate limit exceeded',
        100,
        0,
        1234567890
      );
      expect(error).toBeInstanceOf(MemoryStackError);
      expect(error.limit).toBe(100);
      expect(error.remaining).toBe(0);
      expect(error.reset).toBe(1234567890);
    });
  });

  describe('ValidationError', () => {
    it('should create validation error', () => {
      const error = new ValidationError('Validation failed', { field: 'content' });
      expect(error).toBeInstanceOf(MemoryStackError);
      expect(error.details).toEqual({ field: 'content' });
    });
  });

  describe('NotFoundError', () => {
    it('should create not found error', () => {
      const error = new NotFoundError('Resource not found');
      expect(error).toBeInstanceOf(MemoryStackError);
      expect(error.message).toBe('Resource not found');
    });
  });

  describe('NetworkError', () => {
    it('should create network error', () => {
      const originalError = new Error('Connection failed');
      const error = new NetworkError('Network request failed', originalError);
      expect(error).toBeInstanceOf(MemoryStackError);
      expect(error.originalError).toBe(originalError);
    });
  });
});





