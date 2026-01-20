/**
 * Type Definitions Unit Tests
 */

import type {
  MemoryStackConfig,
  Message,
  CreateMemoryRequest,
  Memory,
  ListMemoriesRequest,
  SearchMemoriesResponse,
} from '../src/types';

describe('Type Definitions', () => {
  describe('MemoryStackConfig', () => {
    it('should accept valid config', () => {
      const config: MemoryStackConfig = {
        apiKey: 'test-key',
        baseUrl: 'https://api.test.com/api/v1',
        agentName: 'Test Agent',
        agentType: 'test',
        sessionId: 'session-123',
        projectName: 'test-project',
        timeout: 30000,
        enableLogging: false,
      };
      expect(config.apiKey).toBe('test-key');
      expect(config.baseUrl).toBe('https://api.test.com/api/v1');
    });
  });

  describe('Message', () => {
    it('should accept text message', () => {
      const message: Message = {
        role: 'user',
        content: 'Hello',
      };
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello');
    });

    it('should accept message with parts', () => {
      const message: Message = {
        role: 'user',
        content: [
          { type: 'text', text: 'Hello' },
          { type: 'image', data: 'base64data', mimeType: 'image/png' },
        ],
      };
      expect(Array.isArray(message.content)).toBe(true);
    });
  });

  describe('CreateMemoryRequest', () => {
    it('should accept valid request', () => {
      const request: CreateMemoryRequest = {
        messages: [
          { role: 'user', content: 'Test' },
          { role: 'assistant', content: 'Response' },
        ],
        user_id: 'user-123',
        metadata: { key: 'value' },
      };
      expect(request.messages).toHaveLength(2);
      expect(request.user_id).toBe('user-123');
    });
  });

  describe('Memory', () => {
    it('should accept valid memory object', () => {
      const memory: Memory = {
        id: 'mem-123',
        owner_clerk_id: 'owner-123',
        end_user_id: 'user-123',
        content: 'Test content',
        memory_type: 'fact',
        confidence: 0.9,
        metadata: {},
        source_type: 'conversation',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      };
      expect(memory.id).toBe('mem-123');
      expect(memory.confidence).toBe(0.9);
    });
  });
});





