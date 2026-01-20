/**
 * Google Gemini Integration for MemoryStack
 * Adds persistent memory to Gemini AI conversations
 * 
 * Requires: npm install @google/generative-ai
 */

import { MemoryStackClient } from '../client';
import { Memory } from '../types';

export interface GeminiMemoryConfig {
  apiKey: string;
  baseUrl?: string;
  userId: string;
  agentId?: string;
}

/**
 * MemoryStack integration for Google Gemini
 * Enhances Gemini with persistent memory across conversations
 */
export class MemoryStackGemini {
  private client: MemoryStackClient;
  private userId: string;
  private agentId?: string;

  constructor(config: GeminiMemoryConfig) {
    this.client = new MemoryStackClient({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
    });
    this.userId = config.userId;
    this.agentId = config.agentId;
  }

  /**
   * Get relevant memories to include in Gemini context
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

    return `Previous context:\n${response.results.map((m: Memory, i: number) => `${i + 1}. ${m.content}`).join('\n')}`;
  }

  /**
   * Save a conversation turn to memory
   */
  async saveConversation(
    userMessage: string,
    geminiResponse: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.client.add([
      { role: 'user', content: userMessage },
      { role: 'assistant', content: geminiResponse }
    ], {
      userId: this.userId,
      metadata: {
        ...metadata,
        source: 'gemini',
        agentId: this.agentId,
      }
    });
  }

  /**
   * Enhanced chat with memory
   * Returns both the memory context and saves the conversation
   */
  async enhancedChat(
    userMessage: string,
    geminiResponseCallback: (contextualPrompt: string) => Promise<string>,
    options?: { saveToMemory?: boolean; contextLimit?: number }
  ): Promise<{ response: string }> {
    const saveToMemory = options?.saveToMemory ?? true;
    const contextLimit = options?.contextLimit ?? 5;

    // Get memory context
    const memoryContext = await this.getMemoryContext(contextLimit);
    
    // Build contextual prompt
    const contextualPrompt = memoryContext
      ? `${memoryContext}\n\nCurrent message: ${userMessage}`
      : userMessage;

    // Get Gemini response
    const response = await geminiResponseCallback(contextualPrompt);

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
        source: 'gemini',
        agentId: this.agentId,
      }
    });
  }
}
