import { MemoryStackClient } from "../client";

/**
 * OpenAI integration helper for MemoryStack
 * 
 * @example
 * ```typescript
 * import { OpenAIWithMemory } from '@memorystack/sdk/integrations/openai';
 * import OpenAI from 'openai';
 * 
 * const helper = new OpenAIWithMemory({
 *   memoryApiKey: process.env.MEMORYSTACK_API_KEY!,
 *   openaiClient: new OpenAI()
 * });
 * 
 * const response = await helper.chat({
 *   message: "What are my preferences?",
 *   userId: "user_123"
 * });
 * ```
 */
export class OpenAIWithMemory {
  private memoryClient: MemoryStackClient;
  private openaiClient: any;

  constructor(config: {
    memoryApiKey: string;
    openaiClient: any;
    baseUrl?: string;
  }) {
    this.memoryClient = new MemoryStackClient({
      apiKey: config.memoryApiKey,
      baseUrl: config.baseUrl,
    });
    this.openaiClient = config.openaiClient;
  }

  /**
   * Chat with OpenAI using MemoryStack context
   */
  async chat(options: {
    message: string;
    userId?: string;
    model?: string;
    systemPrompt?: string;
    maxMemories?: number;
  }): Promise<string> {
    const {
      message,
      userId,
      model = "gpt-4",
      systemPrompt = "You are a helpful assistant.",
      maxMemories = 5,
    } = options;

    // Get memories for context
    const memories = await this.memoryClient.listMemories({
      user_id: userId,
      limit: maxMemories,
      order: "desc",
    });

    // Build context from memories
    const context = memories.results
      .map((m) => `[${m.memory_type}] ${m.content}`)
      .join("\n");

    // Call OpenAI with context
    const completion = await this.openaiClient.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: `${systemPrompt}\n\nContext about the user:\n${context}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const aiResponse = completion.choices[0].message.content || "";

    // Save conversation to MemoryStack
    await this.memoryClient.add([
      { role: 'user', content: message },
      { role: 'assistant', content: aiResponse }
    ], { userId });

    return aiResponse;
  }

  /**
   * Stream chat with OpenAI using MemoryStack context
   */
  async *streamChat(options: {
    message: string;
    userId?: string;
    model?: string;
    systemPrompt?: string;
    maxMemories?: number;
  }): AsyncGenerator<string, void, unknown> {
    const {
      message,
      userId,
      model = "gpt-4",
      systemPrompt = "You are a helpful assistant.",
      maxMemories = 5,
    } = options;

    // Get memories for context
    const memories = await this.memoryClient.listMemories({
      user_id: userId,
      limit: maxMemories,
      order: "desc",
    });

    const context = memories.results
      .map((m) => `[${m.memory_type}] ${m.content}`)
      .join("\n");

    // Stream OpenAI response
    const stream = await this.openaiClient.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: `${systemPrompt}\n\nContext:\n${context}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
      stream: true,
    });

    let fullResponse = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      fullResponse += content;
      yield content;
    }

    // Save after streaming completes
    await this.memoryClient.add([
      { role: 'user', content: message },
      { role: 'assistant', content: fullResponse }
    ], { userId });
  }
}
