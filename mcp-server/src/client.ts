/**
 * MemoryStack API Client
 * 
 * HTTP client for interacting with MemoryStack REST API
 * Documentation: https://memorystack.app/docs/api-reference/memories
 */

export interface CreateMemoryRequest {
  messages: Array<{
    role: string;
    content: string;
  }>;
  user_id?: string;
  metadata?: Record<string, any>;
}

export interface SearchMemoriesRequest {
  query: string;
  user_id?: string;
  limit?: number;
  mode?: "hybrid" | "vector" | "text" | "graph";
  memory_type?: string;
  min_confidence?: number;
  threshold?: number;
}

export interface ListMemoriesRequest {
  user_id?: string;
  limit?: number;
  cursor?: string;
  order?: "asc" | "desc";
  memory_type?: string;
  min_confidence?: number;
}

export interface UpdateMemoryRequest {
  content?: string;
  memory_type?: string;
  confidence?: number;
  metadata?: Record<string, any>;
}

export interface ReflectRequest {
  timeWindowDays?: number;
  analysisDepth?: "shallow" | "deep";
  dryRun?: boolean;
  minPatternStrength?: number;
}

export interface ConsolidateRequest {
  dryRun?: boolean;
  similarityThreshold?: number;
}

export interface ExportRequest {
  user_id?: string;
  format?: "json" | "csv";
}

export interface ImportRequest {
  memories: Array<{
    content: string;
    memory_type?: string;
    confidence?: number;
    metadata?: Record<string, any>;
  }>;
  user_id?: string;
}

export class MemoryStackClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, ""); // Remove trailing slash
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    params?: Record<string, string>
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value);
        }
      });
    }

    const response = await fetch(url.toString(), {
      method,
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(`API Error (${response.status}): ${JSON.stringify(error)}`);
    }

    return response.json() as Promise<T>;
  }

  async createMemory(request: CreateMemoryRequest) {
    return this.request("POST", "/api/v1/memories", request);
  }

  async searchMemories(request: SearchMemoriesRequest) {
    const params: Record<string, string> = {
      query: request.query,
    };
    
    if (request.user_id) params.user_id = request.user_id;
    if (request.limit) params.limit = request.limit.toString();
    if (request.mode) params.mode = request.mode;
    if (request.memory_type) params.memory_type = request.memory_type;
    if (request.min_confidence !== undefined) params.min_confidence = request.min_confidence.toString();
    if (request.threshold !== undefined) params.threshold = request.threshold.toString();

    return this.request("GET", "/api/v1/memories/search", undefined, params);
  }

  async listMemories(request: ListMemoriesRequest = {}) {
    const params: Record<string, string> = {};
    
    if (request.user_id) params.user_id = request.user_id;
    if (request.limit) params.limit = request.limit.toString();
    if (request.cursor) params.cursor = request.cursor;
    if (request.order) params.order = request.order;
    if (request.memory_type) params.memory_type = request.memory_type;
    if (request.min_confidence !== undefined) params.min_confidence = request.min_confidence.toString();

    return this.request("GET", "/api/v1/memories", undefined, params);
  }

  async getMemory(memoryId: string) {
    return this.request("GET", `/api/v1/memories/${memoryId}`);
  }

  async updateMemory(memoryId: string, request: UpdateMemoryRequest) {
    return this.request("PATCH", `/api/v1/memories/${memoryId}`, request);
  }

  async deleteMemory(memoryId: string, hardDelete: boolean = false) {
    const params: Record<string, string> = hardDelete ? { hard: "true" } : {};
    return this.request("DELETE", `/api/v1/memories/${memoryId}`, undefined, Object.keys(params).length > 0 ? params : undefined);
  }

  async reflectOnMemories(request: ReflectRequest = {}) {
    return this.request("POST", "/api/v1/memories/reflect", request);
  }

  async consolidateMemories(request: ConsolidateRequest = {}) {
    return this.request("POST", "/api/v1/memories/consolidate", request);
  }

  async getMemoryStats(userId?: string) {
    const params: Record<string, string> = userId ? { user_id: userId } : {};
    return this.request("GET", "/api/v1/memories/stats", undefined, Object.keys(params).length > 0 ? params : undefined);
  }

  async exportMemories(request: ExportRequest = {}) {
    const params: Record<string, string> = {};
    if (request.user_id) params.user_id = request.user_id;
    if (request.format) params.format = request.format;
    return this.request("GET", "/api/v1/memories/export", undefined, params);
  }

  async importMemories(request: ImportRequest) {
    return this.request("POST", "/api/v1/memories/import", request);
  }
}


// Alias for backwards compatibility
export const NeuralWeaveClient = MemoryStackClient;
