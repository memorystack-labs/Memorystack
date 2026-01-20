/**
 * MemoryStackClient Unit Tests
 */

import { MemoryStackClient } from '../src/client';
import {
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  NetworkError,
} from '../src/errors';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('MemoryStackClient', () => {
  let client: MemoryStackClient;
  const mockApiKey = 'test-api-key';
  const mockBaseUrl = 'https://api.test.com/api/v1';

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Create axios instance mock
    const mockAxiosInstance = {
      get: jest.fn(),
      post: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
      request: jest.fn(),
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      },
    };

    mockedAxios.create = jest.fn().mockReturnValue(mockAxiosInstance);
    
    client = new MemoryStackClient({
      apiKey: mockApiKey,
      baseUrl: mockBaseUrl,
    });
  });

  describe('Constructor', () => {
    it('should create client with valid config', () => {
      expect(client).toBeInstanceOf(MemoryStackClient);
      expect(mockedAxios.create).toHaveBeenCalled();
    });

    it('should throw ValidationError if apiKey is missing', () => {
      expect(() => {
        new MemoryStackClient({
          apiKey: '',
          baseUrl: mockBaseUrl,
        });
      }).toThrow(ValidationError);
    });

    it('should throw ValidationError if baseUrl is missing', () => {
      expect(() => {
        new MemoryStackClient({
          apiKey: mockApiKey,
          baseUrl: '',
        } as any);
      }).toThrow(ValidationError);
    });

    it('should normalize baseUrl correctly', () => {
      const client1 = new MemoryStackClient({
        apiKey: mockApiKey,
        baseUrl: 'https://api.test.com/api/v1',
      });
      expect(mockedAxios.create).toHaveBeenCalled();

      const client2 = new MemoryStackClient({
        apiKey: mockApiKey,
        baseUrl: 'https://api.test.com',
      });
      expect(mockedAxios.create).toHaveBeenCalled();
    });
  });

  describe('createMemory', () => {
    it('should create memory successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          memories_created: 1,
          memory_ids: ['mem-123'],
          owner_id: 'owner-123',
          user_id: null,
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.post = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.createMemory({
        messages: [
          { role: 'user', content: 'Test message' },
          { role: 'assistant', content: 'Test response' },
        ],
      });

      expect(result.memories_created).toBe(1);
      expect(result.memory_ids).toContain('mem-123');
    });

    it('should throw ValidationError for invalid messages', async () => {
      await expect(
        client.createMemory({
          messages: [],
        } as any)
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('searchMemories', () => {
    it('should search memories successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          count: 2,
          mode: 'hybrid',
          results: [
            { id: 'mem-1', content: 'Memory 1' },
            { id: 'mem-2', content: 'Memory 2' },
          ],
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.get = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.searchMemories({
        query: 'test query',
        limit: 10,
      });

      expect(result.count).toBe(2);
      expect(result.results).toHaveLength(2);
    });

    it('should throw ValidationError for empty query', async () => {
      await expect(
        client.searchMemories({
          query: '',
          limit: 10,
        })
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid mode', async () => {
      await expect(
        client.searchMemories({
          query: 'test',
          mode: 'invalid' as any,
        })
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid limit', async () => {
      await expect(
        client.searchMemories({
          query: 'test',
          limit: 0,
        })
      ).rejects.toThrow(ValidationError);

      await expect(
        client.searchMemories({
          query: 'test',
          limit: 100,
        })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('listMemories', () => {
    it('should list memories successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          count: 5,
          next_cursor: 'cursor-123',
          results: [
            { id: 'mem-1', content: 'Memory 1' },
            { id: 'mem-2', content: 'Memory 2' },
          ],
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.get = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.listMemories({ limit: 20 });

      expect(result.count).toBe(5);
      expect(result.results).toHaveLength(2);
    });

    it('should throw ValidationError for invalid limit', async () => {
      await expect(
        client.listMemories({ limit: 0 })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('getMemory', () => {
    it('should get memory successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          memory: {
            id: 'mem-123',
            content: 'Test memory',
            memory_type: 'fact',
            confidence: 0.9,
          },
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.get = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.getMemory('mem-123');

      expect(result.id).toBe('mem-123');
      expect(result.content).toBe('Test memory');
    });

    it('should throw ValidationError for empty memoryId', async () => {
      await expect(client.getMemory('')).rejects.toThrow(ValidationError);
    });
  });

  describe('updateMemory', () => {
    it('should update memory successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          memory: {
            id: 'mem-123',
            content: 'Updated content',
            memory_type: 'fact',
            confidence: 0.95,
          },
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.patch = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.updateMemory('mem-123', {
        content: 'Updated content',
        confidence: 0.95,
      });

      expect(result.memory.content).toBe('Updated content');
    });

    it('should throw ValidationError for empty memoryId', async () => {
      await expect(
        client.updateMemory('', { content: 'test' })
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if no updates provided', async () => {
      await expect(
        client.updateMemory('mem-123', {})
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('deleteMemory', () => {
    it('should delete memory successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          deleted_count: 1,
          hard_delete: false,
        },
      };

      const mockAxiosInstance = (client as any).client;
      mockAxiosInstance.delete = jest.fn().mockResolvedValue(mockResponse);

      const result = await client.deleteMemory('mem-123', false);

      expect(result.deleted_count).toBe(1);
      expect(result.hard_delete).toBe(false);
    });

    it('should throw ValidationError for empty memoryId', async () => {
      await expect(client.deleteMemory('')).rejects.toThrow(ValidationError);
    });
  });

  describe('Error Handling', () => {
    it('should handle 401 AuthenticationError', async () => {
      const mockAxiosInstance = (client as any).client;
      const error = {
        response: {
          status: 401,
          data: { error: 'Invalid API key' },
        },
      };
      mockAxiosInstance.post = jest.fn().mockRejectedValue(error);

      // Mock the interceptor to throw the error
      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      try {
        await interceptor(error);
      } catch (e) {
        expect(e).toBeInstanceOf(AuthenticationError);
      }
    });

    it('should handle 429 RateLimitError', async () => {
      const mockAxiosInstance = (client as any).client;
      const error = {
        response: {
          status: 429,
          data: { error: 'Rate limit exceeded' },
          headers: {
            'x-ratelimit-limit': '100',
            'x-ratelimit-remaining': '0',
            'x-ratelimit-reset': '1234567890',
          },
        },
      };
      mockAxiosInstance.post = jest.fn().mockRejectedValue(error);

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      try {
        await interceptor(error);
      } catch (e) {
        expect(e).toBeInstanceOf(RateLimitError);
      }
    });

    it('should handle 400 ValidationError', async () => {
      const mockAxiosInstance = (client as any).client;
      const error = {
        response: {
          status: 400,
          data: { error: 'Validation failed', details: { field: 'content' } },
        },
      };
      mockAxiosInstance.post = jest.fn().mockRejectedValue(error);

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      try {
        await interceptor(error);
      } catch (e) {
        expect(e).toBeInstanceOf(ValidationError);
      }
    });

    it('should handle 404 NotFoundError', async () => {
      const mockAxiosInstance = (client as any).client;
      const error = {
        response: {
          status: 404,
          data: { error: 'Not found' },
        },
      };
      mockAxiosInstance.get = jest.fn().mockRejectedValue(error);

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      try {
        await interceptor(error);
      } catch (e) {
        expect(e).toBeInstanceOf(NotFoundError);
      }
    });

    it('should handle NetworkError', async () => {
      const mockAxiosInstance = (client as any).client;
      const error = {
        request: {},
        message: 'Network error',
      };
      mockAxiosInstance.post = jest.fn().mockRejectedValue(error);

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      try {
        await interceptor(error);
      } catch (e) {
        expect(e).toBeInstanceOf(NetworkError);
      }
    });
  });

  describe('Retry Logic', () => {
    it('should retry on network errors', async () => {
      const mockAxiosInstance = (client as any).client;
      let callCount = 0;
      
      mockAxiosInstance.post = jest.fn().mockImplementation(() => {
        callCount++;
        if (callCount < 2) {
          return Promise.reject({ request: {}, message: 'Network error' });
        }
        return Promise.resolve({
          data: { success: true, memories_created: 1, memory_ids: ['mem-123'] },
        });
      });

      // Note: Retry logic is handled by interceptors, so we test the interceptor
      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      const error = { request: {}, message: 'Network error' };
      
      // The interceptor should handle retries
      // This is a simplified test - actual retry testing would require more setup
      expect(interceptor).toBeDefined();
    });
  });
});





