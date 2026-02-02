import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  MemoryStackConfig,
  CreateMemoryRequest,
  CreateMemoryResponse,
  UpdateMemoryResponse,
  ListMemoriesRequest,
  ListMemoriesResponse,
  UsageStats,
  GraphData,
  Memory,
  Message,
  SearchMemoriesResponse,
  ReflectionResponse,
  ConsolidationResponse,
  DeleteMemoryResponse,
  ListAgentMemoriesResponse,
  RetryConfig,
  Logger,
} from './types';
import {
  MemoryStackError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  NetworkError,
} from './errors';

export class MemoryStackClient {
  private client: AxiosInstance;
  private apiKey: string;

  // Optional agent context (auto-detected or explicit)
  private agentId?: string;
  private projectId?: string;
  private sessionId?: string;
  private agentName?: string;
  private agentType?: string;

  // Client configuration
  private timeout: number;
  private retryConfig: Required<RetryConfig>;
  private enableLogging: boolean;
  private logger: Logger;
  private readonly sdkVersion = '1.0.4';

  constructor(config: MemoryStackConfig) {
    if (!config.apiKey) {
      throw new ValidationError('API key is required');
    }

    // Use default production URL if not provided
    const baseUrlInput = config.baseUrl || 'https://www.memorystack.app';

    this.apiKey = config.apiKey;
    this.sessionId = config.sessionId;
    this.agentName = config.agentName;
    this.agentType = config.agentType;

    // Client configuration with defaults
    this.timeout = config.timeout ?? 30000;
    this.enableLogging = config.enableLogging ?? false;
    this.logger = config.logger ?? {
      debug: () => { },
      info: (msg, data) => console.log(`[MemoryOS] ${msg}`, data || ''),
      warn: (msg, data) => console.warn(`[MemoryOS] ${msg}`, data || ''),
      error: (msg, data) => console.error(`[MemoryOS] ${msg}`, data || ''),
    };

    // Retry configuration with defaults
    this.retryConfig = {
      maxRetries: config.retryConfig?.maxRetries ?? 3,
      retryDelay: config.retryConfig?.retryDelay ?? 1000,
      maxRetryDelay: config.retryConfig?.maxRetryDelay ?? 10000,
      retryableStatusCodes: config.retryConfig?.retryableStatusCodes ?? [408, 429, 500, 502, 503, 504],
    };

    // Ensure baseUrl doesn't end with /api/v1 if it already does
    let baseUrl = baseUrlInput.trim();
    if (baseUrl.endsWith('/api/v1')) {
      baseUrl = baseUrl.replace(/\/api\/v1$/, '');
    }
    if (!baseUrl.endsWith('/api/v1')) {
      baseUrl = `${baseUrl}/api/v1`;
    }

    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Key': this.apiKey,
        'X-SDK-Version': this.sdkVersion,
        'User-Agent': `memorystack-nodejs-sdk/${this.sdkVersion}`,
      },
      timeout: this.timeout,
    });

    // Auto-detect agent framework if not explicitly provided
    if (!this.agentName) {
      const detected = this.detectAgentFramework();
      if (detected) {
        this.agentName = detected.name;
        this.agentType = detected.type;
      }
    }

    // Initialize agent if name is provided or detected
    if (this.agentName) {
      this.initializeAgent(config.projectName || 'default').catch(err => {
        console.warn('Failed to initialize agent:', err.message);
      });
    }

    // Request interceptor for logging and request ID
    this.client.interceptors.request.use(
      (config) => {
        // Generate request ID
        const requestId = this.generateRequestId();
        config.headers['X-Request-ID'] = requestId;

        if (this.enableLogging) {
          this.logger.debug?.('Request', {
            method: config.method?.toUpperCase(),
            url: config.url,
            requestId,
            headers: { ...config.headers, Authorization: '[REDACTED]' },
          });
        }

        return config;
      },
      (error) => {
        if (this.enableLogging) {
          this.logger.error?.('Request error', error);
        }
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling, logging, and retry
    this.client.interceptors.response.use(
      (response) => {
        if (this.enableLogging) {
          const requestId = response.config.headers['X-Request-ID'];
          this.logger.debug?.('Response', {
            status: response.status,
            url: response.config.url,
            requestId,
          });
        }
        return response;
      },
      async (error: AxiosError<any>) => {
        const requestId = error.config?.headers?.['X-Request-ID'];
        const retryCount = (error.config as any)?.['__retryCount'] || 0;

        // Check if we should retry
        const isNetworkError = !error.response && error.request;
        const isRetryableStatus = error.response &&
          this.retryConfig.retryableStatusCodes.includes(error.response.status);

        const shouldRetry = (isNetworkError || isRetryableStatus) &&
          retryCount < this.retryConfig.maxRetries;

        if (shouldRetry) {
          const delay = Math.min(
            this.retryConfig.retryDelay * Math.pow(2, retryCount),
            this.retryConfig.maxRetryDelay
          );

          if (this.enableLogging) {
            this.logger.warn?.(`Retrying request (attempt ${retryCount + 1}/${this.retryConfig.maxRetries}) after ${delay}ms`, {
              url: error.config?.url,
              requestId,
              error: error.message,
            });
          }

          // Wait before retrying
          await this.sleep(delay);

          // Mark retry count
          (error.config as any)['__retryCount'] = retryCount + 1;

          // Retry the request
          return this.client.request(error.config!);
        }

        // No more retries - handle error
        if (this.enableLogging) {
          this.logger.error?.('Response error', {
            status: error.response?.status,
            message: error.message,
            url: error.config?.url,
            requestId,
            retryCount,
          });
        }

        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.error || 'API request failed';
          const details = error.response.data?.details;

          // Extract rate limit headers
          const headers = error.response.headers;
          const limit = headers['x-ratelimit-limit'];
          const remaining = headers['x-ratelimit-remaining'];
          const reset = headers['x-ratelimit-reset'];

          switch (status) {
            case 401:
              throw new AuthenticationError(message, details);
            case 429:
              throw new RateLimitError(
                message,
                limit ? parseInt(limit) : undefined,
                remaining ? parseInt(remaining) : undefined,
                reset ? parseInt(reset) : undefined
              );
            case 400:
              throw new ValidationError(message, details);
            case 404:
              throw new NotFoundError(message);
            default:
              throw new MemoryStackError(message, status, details);
          }
        }

        if (error.request) {
          throw new NetworkError('Network request failed', error);
        }

        throw new MemoryStackError(error.message);
      }
    );
  }

  /**
   * Generate a unique request ID
   * @private
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Sleep for specified milliseconds
   * @private
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }


  /**
   * Detect if SDK is being used within an agent framework
   * @private
   */
  private detectAgentFramework(): { name: string; type: string } | null {
    // Check for CrewAI
    if (typeof global !== 'undefined' && (global as any).__crewai_agent__) {
      const agent = (global as any).__crewai_agent__;
      return {
        name: agent.role || 'CrewAI Agent',
        type: agent.role || 'crewai'
      };
    }

    // Check for LangGraph
    if (typeof global !== 'undefined' && (global as any).__langgraph_agent__) {
      const agent = (global as any).__langgraph_agent__;
      return {
        name: agent.name || 'LangGraph Agent',
        type: 'langgraph'
      };
    }

    // Check for AutoGPT
    if (typeof global !== 'undefined' && (global as any).__autogpt_agent__) {
      const agent = (global as any).__autogpt_agent__;
      return {
        name: agent.name || 'AutoGPT Agent',
        type: 'autonomous'
      };
    }

    return null;
  }

  /**
   * Initialize agent (create initial memory to register agent)
   * @private
   */
  private async initializeAgent(projectName: string): Promise<void> {
    try {
      // Agent initialization happens automatically on first memory creation
      // via /memories/agents endpoint which handles agent_name parameter
      // No need to pre-create agent - it will be created on first use
      console.log(`Agent "${this.agentName}" will be initialized on first memory creation`);
    } catch (error) {
      // Silently fail - agent features are optional
      console.warn('Agent initialization note:', error);
    }
  }

  /**
   * Add a memory - the simplest way to store information
   * 
   * @example
   * // Simple text
   * await client.add("User prefers dark mode");
   * 
   * // With user ID (for B2B apps)
   * await client.add("User prefers dark mode", { userId: "user_123" });
   * 
   * // Conversation format
   * await client.add([
   *   { role: "user", content: "I love TypeScript" },
   *   { role: "assistant", content: "Great choice!" }
   * ]);
   */
  async add(
    content: string | Message[],
    options?: {
      userId?: string;
      metadata?: Record<string, any>;
      // Scoping fields (stored in dedicated columns, not metadata)
      agentId?: string;
      teamId?: string;
      sessionId?: string;
      conversationId?: string;
    }
  ): Promise<CreateMemoryResponse> {
    // Normalize content to messages array
    let messages: Message[];

    if (typeof content === 'string') {
      // Simple string -> single user message
      messages = [{ role: 'user', content }];
    } else if (Array.isArray(content)) {
      // Already messages array
      messages = content;
    } else {
      throw new ValidationError('Content must be a string or array of messages');
    }

    // Validate
    if (messages.length === 0) {
      throw new ValidationError('At least one message is required');
    }
    if (messages.length > 100) {
      throw new ValidationError('Maximum 100 messages per request');
    }
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        throw new ValidationError(`Message missing role or content: ${JSON.stringify(msg)}`);
      }
    }

    // Build payload - scoping fields go at top level (not in metadata)
    // Priority: explicit options > metadata > instance defaults
    const agentId = options?.agentId || options?.metadata?.agent_id || this.agentId;
    const teamId = options?.teamId || options?.metadata?.team_id;
    const sessionId = options?.sessionId || options?.metadata?.session_id || this.sessionId;
    const conversationId = options?.conversationId || options?.metadata?.conversation_id;

    // Filter out scoping fields from metadata (they go to top level)
    const cleanMetadata = options?.metadata
      ? Object.fromEntries(
        Object.entries(options.metadata).filter(([key]) =>
          !['agent_id', 'team_id', 'session_id', 'conversation_id'].includes(key)
        )
      )
      : undefined;

    const payload: any = {
      messages,
      ...(options?.userId && { user_id: options.userId }),
      // Scoping fields at top level for proper column storage
      ...(agentId && { agent_id: agentId }),
      ...(teamId && { team_id: teamId }),
      ...(sessionId && { session_id: sessionId }),
      ...(conversationId && { conversation_id: conversationId }),
      // Agent name/type for auto-registration
      ...(this.agentName && { agent_name: this.agentName }),
      ...(this.agentType && { agent_type: this.agentType }),
      // Clean metadata (without scoping fields)
      ...(cleanMetadata && Object.keys(cleanMetadata).length > 0 && { metadata: cleanMetadata }),
    };

    const endpoint = this.agentName ? '/memories/agents' : '/memories';
    const response = await this.client.post<CreateMemoryResponse>(endpoint, payload);

    if (response.data.agent_id) this.agentId = response.data.agent_id;
    if (response.data.project_id) this.projectId = response.data.project_id;

    return response.data;
  }

  /**
   * @deprecated Use add() instead - simpler API
   */
  async createMemory(request: CreateMemoryRequest): Promise<CreateMemoryResponse> {
    return this.add(request.messages, {
      userId: request.user_id,
      metadata: request.metadata,
    });
  }

  /**
   * List memories with optional filtering and pagination
   * @param request - List request with filters
   * @returns Paginated list of memories
   */
  async listMemories(request: ListMemoriesRequest = {}): Promise<ListMemoriesResponse> {
    // Validate limit
    if (request.limit !== undefined) {
      if (!Number.isInteger(request.limit) || request.limit < 1 || request.limit > 100) {
        throw new ValidationError(
          `Invalid limit: ${request.limit}. Must be an integer between 1 and 100`
        );
      }
    }

    // Validate order
    if (request.order && !['asc', 'desc'].includes(request.order)) {
      throw new ValidationError(
        `Invalid order: "${request.order}". Must be 'asc' or 'desc'`
      );
    }

    // Validate min_confidence
    if (request.min_confidence !== undefined) {
      if (typeof request.min_confidence !== 'number' || request.min_confidence < 0 || request.min_confidence > 1) {
        throw new ValidationError(
          `Invalid min_confidence: ${request.min_confidence}. Must be a number between 0 and 1`
        );
      }
    }

    const params = new URLSearchParams();

    if (request.user_id !== undefined) {
      params.append('user_id', request.user_id);
    }
    if (request.limit !== undefined) {
      params.append('limit', request.limit.toString());
    }
    if (request.cursor) {
      params.append('cursor', request.cursor);
    }
    if (request.order) {
      params.append('order', request.order);
    }
    if (request.memory_type) {
      params.append('memory_type', request.memory_type);
    }
    if (request.min_confidence !== undefined) {
      params.append('min_confidence', request.min_confidence.toString());
    }
    if (request.include_embedding !== undefined) {
      params.append('include_embedding', request.include_embedding.toString());
    }

    const response = await this.client.get<ListMemoriesResponse>(
      `/memories?${params.toString()}`
    );
    return response.data;
  }

  /**
   * Get usage statistics for the authenticated user
   * @returns Usage stats including API calls, storage, and limits
   */
  async getStats(): Promise<UsageStats> {
    const response = await this.client.get<UsageStats>('/stats');
    return response.data;
  }

  /**
   * Get knowledge graph data (requires Clerk authentication, not API key)
   * Note: This endpoint is typically used from the dashboard UI
   * @returns Graph nodes and links
   */
  async getGraph(): Promise<GraphData> {
    const response = await this.client.get<GraphData>('/graph');
    return response.data;
  }

  /**
   * List memories with optional filtering
   * @deprecated Use search() for finding specific memories
   */
  async list(options?: { userId?: string; limit?: number }): Promise<ListMemoriesResponse> {
    return this.listMemories({
      user_id: options?.userId,
      limit: options?.limit ?? 20,
    });
  }

  // Legacy helper methods - kept for backward compatibility but deprecated
  /** @deprecated Use add() instead */
  async addConversation(userMessage: string, assistantMessage: string, userId?: string, metadata?: Record<string, any>): Promise<CreateMemoryResponse> {
    return this.add([{ role: 'user', content: userMessage }, { role: 'assistant', content: assistantMessage }], { userId, metadata });
  }
  /** @deprecated Use add() instead */
  async addMessage(message: string, userId?: string, metadata?: Record<string, any>): Promise<CreateMemoryResponse> {
    return this.add(message, { userId, metadata });
  }
  /** @deprecated Use list() instead */
  async getUserMemories(userId: string, limit: number = 20): Promise<ListMemoriesResponse> { return this.listMemories({ user_id: userId, limit }); }
  /** @deprecated Use list() instead */
  async getPersonalMemories(limit: number = 20): Promise<ListMemoriesResponse> { return this.listMemories({ user_id: 'self', limit }); }
  /** @deprecated Use list() instead */
  async getAllMemories(limit: number = 20): Promise<ListMemoriesResponse> { return this.listMemories({ user_id: 'all', limit }); }

  /**
   * Get a single memory by ID
   * @param memoryId - Memory ID to retrieve
   * @returns Memory object
   * @throws {NotFoundError} if memory not found
   * @throws {MemoryStackError} if endpoint doesn't exist (404) - GET endpoint may need to be implemented
   */
  async getMemory(memoryId: string): Promise<Memory> {
    try {
      const response = await this.client.get<{ success: boolean; memory: Memory }>(
        `/memories/${memoryId}`
      );
      return response.data.memory;
    } catch (error: any) {
      // If endpoint doesn't exist, provide helpful error message
      if (error.statusCode === 404 && error.message?.includes('404')) {
        throw new NotFoundError(
          `Memory not found or GET endpoint not implemented. Memory ID: ${memoryId}`
        );
      }
      throw error;
    }
  }

  /**
   * Update an existing memory
   * @param memoryId - Memory ID to update
   * @param updates - Fields to update
   */
  async updateMemory(
    memoryId: string,
    updates: {
      content?: string;
      memory_type?: string;
      confidence?: number;
      metadata?: Record<string, any>;
    }
  ): Promise<UpdateMemoryResponse> {
    // Validate memoryId
    if (!memoryId || memoryId.trim().length === 0) {
      throw new ValidationError('Memory ID is required');
    }

    // Validate that at least one field is being updated
    if (!updates.content && updates.memory_type === undefined && updates.confidence === undefined && updates.metadata === undefined) {
      throw new ValidationError('At least one field must be provided for update');
    }

    // Validate content if provided
    if (updates.content !== undefined && updates.content.trim().length === 0) {
      throw new ValidationError('Content cannot be empty');
    }

    // Validate confidence if provided
    if (updates.confidence !== undefined) {
      if (typeof updates.confidence !== 'number' || updates.confidence < 0 || updates.confidence > 1) {
        throw new ValidationError(
          `Invalid confidence: ${updates.confidence}. Must be a number between 0 and 1`
        );
      }
    }
    const response = await this.client.patch<UpdateMemoryResponse>(
      `/memories/${memoryId}`,
      updates
    );
    return response.data;
  }

  /**
   * Delete a single memory
   * @param memoryId - Memory ID to delete
   * @param hard - Permanently delete (true) or soft delete (false)
   */
  async deleteMemory(
    memoryId: string,
    hard: boolean = false
  ): Promise<DeleteMemoryResponse> {
    // Validate memoryId
    if (!memoryId || memoryId.trim().length === 0) {
      throw new ValidationError('Memory ID is required');
    }
    const response = await this.client.delete<{
      success: boolean;
      deleted_count: number;
      hard_delete: boolean;
    }>(`/memories/${memoryId}?hard=${hard}`);
    return response.data;
  }

  /**
   * Delete multiple memories at once
   * @param memoryIds - Array of memory IDs to delete
   * @param hard - Permanently delete (true) or soft delete (false)
   */
  async deleteMemories(
    memoryIds: string[],
    hard: boolean = false
  ): Promise<{
    success: boolean;
    deleted_count: number;
    failed_count: number;
    total_requested: number;
  }> {
    const response = await this.client.delete('/memories/batch', {
      data: {
        memory_ids: memoryIds,
        hard,
      },
    });
    return response.data;
  }

  /**
   * Search memories - find relevant information
   * 
   * @example
   * // Simple search
   * const results = await client.search("user preferences");
   * 
   * // With user ID (for B2B apps)
   * const results = await client.search("user preferences", { userId: "user_123" });
   * 
   * // With limit
   * const results = await client.search("user preferences", { limit: 5 });
   */
  async search(
    query: string,
    options?: {
      userId?: string;
      min_confidence?: number;
      // Allow other parameters (e.g., start_date, end_date, etc.)
      [key: string]: any;
    }
  ): Promise<SearchMemoriesResponse> {
    if (!query || query.trim().length === 0) {
      throw new ValidationError('Search query is required');
    }

    const limit = options?.limit ?? 10;
    if (limit < 1 || limit > 50) {
      throw new ValidationError('Limit must be between 1 and 50');
    }

    const params = new URLSearchParams();
    params.append('query', query);
    params.append('limit', limit.toString());
    // Use best default mode internally - user doesn't need to know
    params.append('mode', 'hybrid');

    // Add known parameter mappings (camelCase -> snake_case) and pass through others
    if (options) {
      if (options.userId) params.append('user_id', options.userId);
      if (options.agentId) params.append('agent_id', options.agentId);
      if (options.teamId) params.append('team_id', options.teamId);
      if (options.sessionId) params.append('session_id', options.sessionId);
      if (options.conversationId) params.append('conversation_id', options.conversationId);
      if (options.memory_type) params.append('memory_type', options.memory_type);
      if (options.min_confidence !== undefined) params.append('min_confidence', options.min_confidence.toString());

      // Pass through any other options as-is
      const knownKeys = [
        'userId', 'limit', 'agentId', 'teamId', 'sessionId',
        'conversationId', 'memory_type', 'min_confidence'
      ];

      Object.keys(options).forEach(key => {
        if (!knownKeys.includes(key) && options[key] !== undefined && options[key] !== null) {
          // Convert camelCase to snake_case for common convention if needed, 
          // or just pass as is (user responsibility to match API).
          // We'll pass as-is to be safe and flexible.
          params.append(key, String(options[key]));
        }
      });
    }

    const response = await this.client.get(`/memories/search?${params.toString()}`);
    return response.data;
  }

  /**
   * @deprecated Use search() instead - simpler API
   */
  async searchMemories(options: {
    query: string;
    userId?: string;
    limit?: number;
    mode?: string;
    [key: string]: any;
  }): Promise<SearchMemoriesResponse> {
    return this.search(options.query, {
      userId: options.userId,
      limit: options.limit,
    });
  }

  /**
   * List memories for the current agent
   * @param options - List options
   */
  async listAgentMemories(options?: {
    limit?: number;
    cursor?: string;
    includeTeam?: boolean;
    includeProject?: boolean;
  }): Promise<ListAgentMemoriesResponse> {
    // Validate limit
    if (options?.limit !== undefined) {
      if (!Number.isInteger(options.limit) || options.limit < 1 || options.limit > 100) {
        throw new ValidationError(
          `Invalid limit: ${options.limit}. Must be an integer between 1 and 100`
        );
      }
    }
    if (!this.agentId) {
      throw new Error('Agent not initialized. Create a memory first or provide agentName in constructor.');
    }

    const params = new URLSearchParams();
    params.append('agent_id', this.agentId);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.cursor) params.append('cursor', options.cursor);
    if (options?.includeTeam !== undefined) params.append('include_team', options.includeTeam.toString());
    if (options?.includeProject !== undefined) params.append('include_project', options.includeProject.toString());

    const response = await this.client.get(`/memories/agents?${params.toString()}`);
    return response.data;
  }

  /**
   * Run reflection analysis on memories to generate insights
   * @param options - Reflection options
   */
  async reflectOnMemories(options?: {
    timeWindowDays?: number;
    analysisDepth?: 'shallow' | 'deep';
    dryRun?: boolean;
    minPatternStrength?: number;
  }): Promise<ReflectionResponse> {
    // Validate timeWindowDays
    if (options?.timeWindowDays !== undefined) {
      if (!Number.isInteger(options.timeWindowDays) || options.timeWindowDays < 1 || options.timeWindowDays > 90) {
        throw new ValidationError(
          `Invalid timeWindowDays: ${options.timeWindowDays}. Must be an integer between 1 and 90`
        );
      }
    }

    // Validate analysisDepth
    if (options?.analysisDepth && !['shallow', 'deep'].includes(options.analysisDepth)) {
      throw new ValidationError(
        `Invalid analysisDepth: "${options.analysisDepth}". Must be 'shallow' or 'deep'`
      );
    }

    // Validate minPatternStrength
    if (options?.minPatternStrength !== undefined) {
      if (typeof options.minPatternStrength !== 'number' || options.minPatternStrength < 0 || options.minPatternStrength > 1) {
        throw new ValidationError(
          `Invalid minPatternStrength: ${options.minPatternStrength}. Must be a number between 0 and 1`
        );
      }
    }
    const payload = {
      timeWindowDays: options?.timeWindowDays || 7,
      analysisDepth: options?.analysisDepth || 'shallow',
      dryRun: options?.dryRun || false,
      minPatternStrength: options?.minPatternStrength || 0.7,
    };

    const response = await this.client.post('/memories/reflect', payload);
    return response.data;
  }

  /**
   * Consolidate duplicate or similar memories
   * @param options - Consolidation options
   */
  async consolidateMemories(options?: {
    similarityThreshold?: number;
    checkRedundancy?: boolean;
    dryRun?: boolean;
  }): Promise<ConsolidationResponse> {
    // Validate similarityThreshold
    if (options?.similarityThreshold !== undefined) {
      if (typeof options.similarityThreshold !== 'number' || options.similarityThreshold < 0 || options.similarityThreshold > 1) {
        throw new ValidationError(
          `Invalid similarityThreshold: ${options.similarityThreshold}. Must be a number between 0 and 1`
        );
      }
    }
    const payload = {
      similarity_threshold: options?.similarityThreshold || 0.90,
      check_redundancy: options?.checkRedundancy !== false,
      dry_run: options?.dryRun || false,
    };

    const response = await this.client.post('/memories/consolidate', payload);
    return response.data;
  }

  /**
   * Export memories
   * @param options - Export options
   */
  async exportMemories(options?: {
    format?: 'json' | 'csv';
    userId?: string;
  }): Promise<any> {
    const payload: any = {
      format: options?.format || 'json',
    };

    if (options?.userId) payload.user_id = options.userId;

    const response = await this.client.post('/memories/export', payload);
    return response.data;
  }

  /**
   * Import memories
   * @param memories - Array of memories to import
   */
  async importMemories(memories: Array<{
    content: string;
    memory_type?: string;
    confidence?: number;
    metadata?: Record<string, any>;
  }>): Promise<{ success: boolean; imported: number; failed: number }> {
    if (!memories || memories.length === 0) {
      throw new ValidationError('At least one memory is required for import');
    }

    const response = await this.client.post('/memories/import', { memories });
    return response.data;
  }

  // Auto-maintenance configuration methods

  /**
   * Get current auto-maintenance configuration
   */
  async getAutoMaintenanceConfig(): Promise<any> {
    const response = await this.client.get('/auto-maintenance/config');
    return response.data;
  }

  /**
   * Update auto-maintenance configuration
   */
  async updateAutoMaintenanceConfig(config: {
    consolidation_enabled?: boolean;
    consolidation_frequency?: 'daily' | 'weekly' | 'monthly';
    reflection_enabled?: boolean;
    reflection_frequency?: 'daily' | 'weekly' | 'monthly';
  }): Promise<any> {
    const response = await this.client.post('/auto-maintenance/config', config);
    return response.data;
  }
}


