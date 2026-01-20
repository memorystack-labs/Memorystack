/**
 * LlamaIndex Integration for MemoryStack
 * Adds persistent memory to LlamaIndex applications
 * 
 * Requires: npm install llamaindex
 */

import { MemoryStackClient } from '../client';
import { Memory } from '../types';

export interface LlamaIndexMemoryConfig {
  apiKey: string;
  baseUrl?: string;
  userId: string;
  agentId?: string;
}

/**
 * MemoryStack integration for LlamaIndex
 * Provides persistent memory for RAG and agent applications
 */
export class MemoryStackLlamaIndex {
  private client: MemoryStackClient;
  private userId: string;
  private agentId?: string;

  constructor(config: LlamaIndexMemoryConfig) {
    this.client = new MemoryStackClient({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
    });
    this.userId = config.userId;
    this.agentId = config.agentId;
  }

  /**
   * Get relevant memories for query context
   */
  async getMemoryContext(limit: number = 5): Promise<string> {
    const response = await this.client.listMemories({
      user_id: this.userId,
      limit,
      order: 'desc',
    });

    if (response.results.length === 0) {
      return '';
    }

    return response.results.map((m: Memory, i: number) => `Memory ${i + 1}: ${m.content}`).join('\n');
  }

  /**
   * Save a query-response pair to memory
   */
  async saveQueryResponse(
    query: string,
    response: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.client.add([
      { role: 'user', content: query },
      { role: 'assistant', content: response }
    ], {
      userId: this.userId,
      metadata: {
        ...metadata,
        source: 'llamaindex',
        agentId: this.agentId,
      }
    });
  }

  /**
   * Enhanced query with memory
   * Augments LlamaIndex queries with historical context
   */
  async enhancedQuery(
    query: string,
    llamaIndexCallback: (contextualQuery: string) => Promise<string>,
    options?: { saveToMemory?: boolean; contextLimit?: number }
  ): Promise<{ response: string }> {
    const saveToMemory = options?.saveToMemory ?? true;
    const contextLimit = options?.contextLimit ?? 5;

    // Get memory context
    const memoryContext = await this.getMemoryContext(contextLimit);
    
    // Build contextual query
    const contextualQuery = memoryContext
      ? `Previous interactions:\n${memoryContext}\n\nCurrent query: ${query}`
      : query;

    // Execute LlamaIndex query
    const response = await llamaIndexCallback(contextualQuery);

    // Save to memory
    if (saveToMemory) {
      await this.saveQueryResponse(query, response);
    }

    return { response };
  }

  /**
   * Save a custom memory
   */
  async saveMemory(content: string, metadata?: Record<string, any>): Promise<void> {
    await this.client.add(content, {
      userId: this.userId,
      metadata: {
        ...metadata,
        source: 'llamaindex',
        agentId: this.agentId,
      }
    });
  }

  /**
   * Get all memories for a user (useful for context building)
   */
  async getAllMemories(limit: number = 50): Promise<Memory[]> {
    const response = await this.client.listMemories({
      user_id: this.userId,
      limit,
      order: 'desc',
    });
    return response.results;
  }

  /**
   * Save document interaction to memory
   */
  async saveDocumentInteraction(
    documentId: string,
    interaction: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.saveMemory(interaction, {
      ...metadata,
      documentId,
      type: 'document_interaction',
    });
  }
}
