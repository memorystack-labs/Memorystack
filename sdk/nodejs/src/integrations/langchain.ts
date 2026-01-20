import { MemoryStackClient } from "../client";

/**
 * LangChain memory integration for MemoryStack
 * 
 * Note: Requires langchain package to be installed separately:
 * npm install langchain
 * 
 * @example
 * ```typescript
 * import { MemoryStackChatMemory } from '@memorystack/sdk/integrations/langchain';
 * import { ConversationChain } from 'langchain/chains';
 * import { ChatOpenAI } from 'langchain/chat_models/openai';
 * 
 * const memory = new MemoryStackChatMemory({
 *   apiKey: process.env.MEMORYSTACK_API_KEY!,
 *   userId: 'user_123'
 * });
 * 
 * const chain = new ConversationChain({
 *   llm: new ChatOpenAI(),
 *   memory
 * });
 * 
 * const response = await chain.call({ input: "Hello!" });
 * ```
 */
export class MemoryStackChatMemory {
  private client: MemoryStackClient;
  private userId?: string;
  public memoryKey = "history";

  constructor(config: { apiKey: string; userId?: string; baseUrl?: string }) {
    this.client = new MemoryStackClient({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
    });
    this.userId = config.userId;
  }

  get memoryKeys(): string[] {
    return [this.memoryKey];
  }

  /**
   * Load conversation history from MemoryStack
   */
  async loadMemoryVariables(): Promise<{ [key: string]: string }> {
    try {
      const memories = await this.client.listMemories({
        user_id: this.userId,
        limit: 10,
        order: "desc",
      });

      // Format memories as conversation history
      const history = memories.results
        .map((m) => `[${m.memory_type}] ${m.content}`)
        .join("\n");

      return { [this.memoryKey]: history };
    } catch (error) {
      console.error("Error loading memories:", error);
      return { [this.memoryKey]: "" };
    }
  }

  /**
   * Save conversation to MemoryStack
   */
  async saveContext(
    inputValues: Record<string, any>,
    outputValues: Record<string, any>
  ): Promise<void> {
    try {
      const userMessage = inputValues.input || inputValues.question || "";
      const aiMessage = outputValues.output || outputValues.answer || "";

      if (userMessage && aiMessage) {
        await this.client.add([
          { role: 'user', content: userMessage },
          { role: 'assistant', content: aiMessage }
        ], { userId: this.userId });
      }
    } catch (error) {
      console.error("Error saving context:", error);
    }
  }

  /**
   * Clear memory (optional implementation)
   */
  async clear(): Promise<void> {
    // MemoryStack doesn't support bulk delete yet
    // This is a no-op for now
  }
}
