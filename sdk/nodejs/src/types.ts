/**
 * MemoryStack SDK Types
 */

export interface MemoryStackConfig {
  apiKey: string;
  baseUrl?: string;
  
  // Optional agent parameters (auto-detected or explicit)
  agentName?: string;      // Agent name (e.g., "Support Agent")
  agentType?: string;      // Agent type (e.g., "support", "sales")
  sessionId?: string;      // Session ID for conversation tracking
  projectName?: string;    // Project name (default: "default")
  
  // Optional client configuration
  timeout?: number;         // Request timeout in milliseconds (default: 30000)
  retryConfig?: RetryConfig; // Retry configuration for network errors
  enableLogging?: boolean;  // Enable request/response logging (default: false)
  logger?: Logger;          // Custom logger function (optional)
}

export interface RetryConfig {
  maxRetries?: number;     // Maximum number of retries (default: 3)
  retryDelay?: number;     // Initial retry delay in ms (default: 1000)
  maxRetryDelay?: number;  // Maximum retry delay in ms (default: 10000)
  retryableStatusCodes?: number[]; // HTTP status codes to retry (default: [408, 429, 500, 502, 503, 504])
}

export interface Logger {
  debug?: (message: string, data?: any) => void;
  info?: (message: string, data?: any) => void;
  warn?: (message: string, data?: any) => void;
  error?: (message: string, data?: any) => void;
}

export type MessageRole = 'user' | 'assistant' | 'system';

export interface TextPart {
  type: 'text';
  text: string;
}

export interface ImagePart {
  type: 'image';
  data: string; // base64 encoded
  mimeType: string;
}

export interface DocumentPart {
  type: 'document';
  data: string; // base64 encoded
  mimeType?: string;
}

export interface AudioPart {
  type: 'audio';
  data: string; // base64 encoded
  mimeType?: string;
}

export type MessagePart = TextPart | ImagePart | DocumentPart | AudioPart;

export type MessageContent = string | MessagePart | MessagePart[];

export interface Message {
  role: MessageRole;
  content: MessageContent;
}

export interface CreateMemoryRequest {
  messages: Message[];
  user_id?: string;
  metadata?: Record<string, any>;
}

export interface CreateMemoryResponse {
  success: boolean;
  memories_created: number;
  memory_ids: string[];
  owner_id: string;
  user_id: string | null;
  message?: string;
  agent_id?: string;
  project_id?: string;
}

export interface UpdateMemoryResponse {
  success: boolean;
  memory: Memory;
  updated_fields?: string[];
  previous_values?: Record<string, any>;
  timestamp?: string;
}

export interface Memory {
  id: string;
  owner_clerk_id: string;
  end_user_id: string | null;
  content: string;
  memory_type: string;
  confidence: number;
  metadata: Record<string, any>;
  source_type: string;
  created_at: string;
  updated_at: string;
  embedding?: number[];
}

export interface ListMemoriesRequest {
  user_id?: string | 'self' | 'all';
  limit?: number;
  cursor?: string;
  order?: 'asc' | 'desc';
  memory_type?: string;
  min_confidence?: number;
  include_embedding?: boolean;
}

export interface ListMemoriesResponse {
  success: boolean;
  count: number;
  next_cursor: string | null;
  results: Memory[];
}

export interface UsageStats {
  success: boolean;
  owner_id: string;
  plan_tier: string | null;
  totals: {
    total_memories: number;
    total_api_calls: number;
  };
  usage: {
    current_month_api_calls: number;
    monthly_api_limit: number;
  };
  storage: {
    total_storage_bytes: number;
    storage_limit_bytes: number;
  };
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'owner' | 'enduser' | 'memory';
  group: number;
  content?: string;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
  error?: string;
}

/**
 * Search modes:
 * - hybrid (default): RRF-based fusion of vector + text search - best for general queries
 * - vector: Pure semantic similarity search - best for conceptual queries
 * - text: Pure keyword/text search - best for exact term matching
 * - graph: Full graph-enhanced search with entity extraction - best for complex multi-hop queries
 * - temporal: RRF + temporal enhancements (recency boost, contradiction awareness, entity evolution)
 */
export type SearchMode = 'hybrid' | 'vector' | 'text' | 'graph' | 'temporal';

export interface TemporalAnalysis {
  is_time_sensitive: boolean;
  is_evolution_query: boolean;
  detected_entities: string[];
  contradictions_found: number;
  recency_applied: boolean;
}

export interface SearchMemoriesResponse {
  success: boolean;
  count: number;
  mode: SearchMode;
  graph_search_used?: boolean;
  temporal_search_used?: boolean;
  entity_boosted_results?: number;
  relationship_boosted_results?: number;
  temporal_analysis?: TemporalAnalysis;
  results: Memory[];
}

export interface ReflectionResponse {
  success: boolean;
  insights_generated?: number;
  patterns_detected?: number;
  batch_job_id?: string;
  mode?: 'sync' | 'async';
  estimated_completion?: string;
  message?: string;
}

export interface ConsolidationResponse {
  success: boolean;
  memories_merged?: number;
  duplicates_found?: number;
  batch_job_id?: string;
  mode?: 'sync' | 'async';
  estimated_completion?: string;
  message?: string;
}

export interface DeleteMemoryResponse {
  success: boolean;
  deleted_count: number;
  hard_delete: boolean;
}

export interface ListAgentMemoriesResponse {
  success: boolean;
  count: number;
  data: Memory[];
  next_cursor?: string;
}

