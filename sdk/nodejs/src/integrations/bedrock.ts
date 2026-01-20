/**
 * Amazon Bedrock Integration for MemoryStack
 * Adds persistent memory to AWS Bedrock models
 * 
 * Requires: npm install @aws-sdk/client-bedrock-runtime
 */

import { MemoryStackClient } from '../client';
import { Memory } from '../types';

export interface BedrockMemoryConfig {
  apiKey: string;
  baseUrl?: string;
  userId: string;
  agentId?: string;
}

/**
 * MemoryStack integration for Amazon Bedrock
 * Enhances Bedrock models with persistent memory
 */
export class MemoryStackBedrock {
  private client: MemoryStackClient;
  private userId: string;
  private agentId?: string;

  constructor(config: BedrockMemoryConfig) {
    this.client = new MemoryStackClient({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
    });
    this.userId = config.userId;
    this.agentId = config.agentId;
  }

  /**
   * Get relevant memories for Bedrock context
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

    return `Relevant memories:\n${response.results.map((m: Memory, i: number) => `${i + 1}. ${m.content}`).join('\n')}`;
  }

  /**
   * Save a conversation to memory
   */
  async saveConversation(
    userMessage: string,
    bedrockResponse: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.client.add([
      { role: 'user', content: userMessage },
      { role: 'assistant', content: bedrockResponse }
    ], {
      userId: this.userId,
      metadata: {
        ...metadata,
        source: 'bedrock',
        agentId: this.agentId,
      }
    });
  }

  /**
   * Enhanced invoke with memory
   * Wraps Bedrock model invocation with memory context
   */
  async enhancedInvoke(
    userMessage: string,
    bedrockInvokeCallback: (contextualPrompt: string) => Promise<string>,
    options?: { saveToMemory?: boolean; contextLimit?: number }
  ): Promise<{ response: string }> {
    const saveToMemory = options?.saveToMemory ?? true;
    const contextLimit = options?.contextLimit ?? 5;

    // Get memory context
    const memoryContext = await this.getMemoryContext(contextLimit);
    
    // Build contextual prompt
    const contextualPrompt = memoryContext
      ? `${memoryContext}\n\nCurrent request: ${userMessage}`
      : userMessage;

    // Invoke Bedrock model
    const response = await bedrockInvokeCallback(contextualPrompt);

    // Save to memory
    if (saveToMemory) {
      await this.saveConversation(userMessage, response);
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
        source: 'bedrock',
        agentId: this.agentId,
      }
    });
  }

  /**
   * Get memories for Bedrock Agent context
   */
  async getAgentMemories(limit: number = 10): Promise<Memory[]> {
    const response = await this.client.listMemories({
      user_id: this.userId,
      limit,
      order: 'desc',
    });
    return response.results;
  }
}
