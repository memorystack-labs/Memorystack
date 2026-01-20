/**
 * MemoryStack API Client
 * 
 * Supports both localhost (for testing) and production endpoints.
 */

import type { Memory, SearchResult, SearchConfig } from './types.js';

// API Endpoints
export const API_ENDPOINTS = {
  LOCAL: 'http://localhost:3000/api/v1',
  PRODUCTION: 'https://memorystack.app/api/v1',
} as const;

export class MemoryStackClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = API_ENDPOINTS.LOCAL) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  /**
   * Get the current API endpoint being used
   */
  getEndpoint(): string {
    return this.baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Create a memory
   */
  async createMemory(params: {
    content: string;
    session_id?: string;
    user_id?: string;
    agent_id?: string;
    metadata?: Record<string, any>;
  }): Promise<Memory> {
    return this.request<Memory>('/memories', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Create memories in batch
   */
  async createMemoriesBatch(memories: Array<{
    content: string;
    session_id?: string;
    user_id?: string;
    agent_id?: string;
    metadata?: Record<string, any>;
  }>): Promise<{ created: number; failed: number }> {
    return this.request('/memories/batch', {
      method: 'POST',
      body: JSON.stringify({ memories }),
    });
  }

  /**
   * Search memories
   */
  async search(
    query: string,
    config: Partial<SearchConfig> = {}
  ): Promise<SearchResult> {
    const start = Date.now();

    const params = new URLSearchParams({
      query,
      limit: String(config.limit || 50),
      mode: 'ultimate',
    });

    // agent_id is required for scoped search (each question has its own agent_id)
    if (config.agent_id) {
      params.set('agent_id', config.agent_id);
    }

    if (config.use_query_expansion !== undefined) {
      params.set('use_query_expansion', String(config.use_query_expansion));
    }
    if (config.use_relationships !== undefined) {
      params.set('use_relationships', String(config.use_relationships));
    }
    if (config.use_reranking !== undefined) {
      params.set('use_reranking', String(config.use_reranking));
    }

    const data = await this.request<{ results: Memory[] }>(
      `/memories/search?${params.toString()}`
    );

    return {
      memories: data.results || [],
      latency_ms: Date.now() - start,
    };
  }

  /**
   * Delete all memories (for clean benchmark runs)
   */
  async deleteAllMemories(): Promise<void> {
    await this.request('/memories', { method: 'DELETE' });
  }

  /**
   * Get memory count
   */
  async getMemoryCount(): Promise<number> {
    const data = await this.request<{ count: number }>('/memories/stats');
    return data.count;
  }
}

export function createClient(): MemoryStackClient {
  const apiKey = process.env.MEMORYSTACK_API_KEY || process.env.NEURAL_WEAVE_API_KEY;
  const baseUrl = process.env.MEMORYSTACK_API_URL || process.env.NEURAL_WEAVE_API_URL || API_ENDPOINTS.LOCAL;

  if (!apiKey) {
    throw new Error('MEMORYSTACK_API_KEY environment variable is required');
  }

  return new MemoryStackClient(apiKey, baseUrl);
}

/**
 * Create a client for localhost testing
 */
export function createLocalClient(apiKey?: string): MemoryStackClient {
  const key = apiKey || process.env.MEMORYSTACK_API_KEY || process.env.NEURAL_WEAVE_API_KEY;
  if (!key) {
    throw new Error('API key is required');
  }
  return new MemoryStackClient(key, API_ENDPOINTS.LOCAL);
}

/**
 * Create a client for production
 */
export function createProductionClient(apiKey?: string): MemoryStackClient {
  const key = apiKey || process.env.MEMORYSTACK_API_KEY || process.env.NEURAL_WEAVE_API_KEY;
  if (!key) {
    throw new Error('API key is required');
  }
  return new MemoryStackClient(key, API_ENDPOINTS.PRODUCTION);
}
