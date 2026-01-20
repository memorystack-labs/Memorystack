/**
 * MCP Tool Definitions for MemoryStack
 * 
 * Comprehensive tool catalog exposing all memory operations
 */

import { Tool } from "@modelcontextprotocol/sdk/types.js";

export const createMemoryTool: Tool = {
  name: "create_memory",
  description: "Store a new memory in MemoryStack. The system will automatically extract facts, generate embeddings, calculate importance scores, and detect contradictions with existing memories.",
  inputSchema: {
    type: "object",
    properties: {
      content: {
        type: "string",
        description: "The memory content to store (text, facts, observations, preferences, etc.)",
      },
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases. Omit for personal memories.",
      },
      memory_type: {
        type: "string",
        description: "Optional: Type of memory (fact, preference, observation, habit, skill, goal, insight)",
      },
      confidence: {
        type: "number",
        description: "Optional: Confidence score (0-1). Defaults to 0.8",
        minimum: 0,
        maximum: 1,
      },
      metadata: {
        type: "object",
        description: "Optional: Additional metadata to attach to the memory",
      },
    },
    required: ["content"],
  },
};

export const searchMemoriesTool: Tool = {
  name: "search_memories",
  description: "Search memories using hybrid retrieval (vector similarity + text search). Supports semantic search, keyword matching, and filtering by type/confidence.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query (natural language or keywords)",
      },
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases",
      },
      limit: {
        type: "number",
        description: "Maximum number of results (1-50, default: 10)",
        minimum: 1,
        maximum: 50,
      },
      mode: {
        type: "string",
        enum: ["hybrid", "vector", "text", "graph"],
        description: "Search mode: hybrid (default, RRF-based fusion), vector (semantic only), text (keyword only), graph (entity-enhanced, slower but better for complex queries)",
      },
      memory_type: {
        type: "string",
        description: "Filter by memory type (fact, preference, observation, etc.)",
      },
      min_confidence: {
        type: "number",
        description: "Minimum confidence threshold (0-1)",
        minimum: 0,
        maximum: 1,
      },
    },
    required: ["query"],
  },
};

export const listMemoriesTool: Tool = {
  name: "list_memories",
  description: "List memories with pagination and filtering. Useful for browsing recent memories or getting an overview.",
  inputSchema: {
    type: "object",
    properties: {
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases",
      },
      limit: {
        type: "number",
        description: "Number of memories per page (1-100, default: 20)",
        minimum: 1,
        maximum: 100,
      },
      cursor: {
        type: "string",
        description: "Pagination cursor from previous response",
      },
      order: {
        type: "string",
        enum: ["asc", "desc"],
        description: "Sort order by creation time (default: desc)",
      },
      memory_type: {
        type: "string",
        description: "Filter by memory type",
      },
      min_confidence: {
        type: "number",
        description: "Minimum confidence threshold",
        minimum: 0,
        maximum: 1,
      },
    },
    required: [],
  },
};

export const getMemoryTool: Tool = {
  name: "get_memory",
  description: "Retrieve a specific memory by ID with full details including metadata and provenance.",
  inputSchema: {
    type: "object",
    properties: {
      memory_id: {
        type: "string",
        description: "The unique memory ID",
      },
    },
    required: ["memory_id"],
  },
};

export const updateMemoryTool: Tool = {
  name: "update_memory",
  description: "Update an existing memory's content, type, confidence, or metadata.",
  inputSchema: {
    type: "object",
    properties: {
      memory_id: {
        type: "string",
        description: "The unique memory ID",
      },
      content: {
        type: "string",
        description: "New content (optional)",
      },
      memory_type: {
        type: "string",
        description: "New memory type (optional)",
      },
      confidence: {
        type: "number",
        description: "New confidence score (optional)",
        minimum: 0,
        maximum: 1,
      },
      metadata: {
        type: "object",
        description: "New metadata (optional, will merge with existing)",
      },
    },
    required: ["memory_id"],
  },
};

export const deleteMemoryTool: Tool = {
  name: "delete_memory",
  description: "Delete a memory. Supports soft delete (default, GDPR-compliant) or hard delete (permanent removal).",
  inputSchema: {
    type: "object",
    properties: {
      memory_id: {
        type: "string",
        description: "The unique memory ID",
      },
      hard_delete: {
        type: "boolean",
        description: "If true, permanently delete. If false (default), soft delete for recovery.",
      },
    },
    required: ["memory_id"],
  },
};

export const reflectOnMemoriesTool: Tool = {
  name: "reflect_on_memories",
  description: "Run reflection analysis to discover patterns, generate insights, and learn from memory history. This is MemoryStack's adaptive learning system that transforms raw memories into higher-level understanding.",
  inputSchema: {
    type: "object",
    properties: {
      time_window_days: {
        type: "number",
        description: "Number of days to analyze (1-90, default: 7)",
        minimum: 1,
        maximum: 90,
      },
      analysis_depth: {
        type: "string",
        enum: ["shallow", "deep"],
        description: "Analysis depth: shallow (faster, basic patterns) or deep (slower, comprehensive)",
      },
      dry_run: {
        type: "boolean",
        description: "If true, preview insights without storing them",
      },
      min_pattern_strength: {
        type: "number",
        description: "Minimum pattern strength threshold (0-1, default: 0.7)",
        minimum: 0,
        maximum: 1,
      },
    },
    required: [],
  },
};

export const consolidateMemoriesTool: Tool = {
  name: "consolidate_memories",
  description: "Manually trigger memory consolidation to merge duplicate or highly similar memories. This normally runs automatically daily.",
  inputSchema: {
    type: "object",
    properties: {
      dry_run: {
        type: "boolean",
        description: "If true, preview consolidation without applying changes",
      },
      similarity_threshold: {
        type: "number",
        description: "Similarity threshold for consolidation (0-1, default: 0.90)",
        minimum: 0,
        maximum: 1,
      },
    },
    required: [],
  },
};

export const getMemoryStatsTool: Tool = {
  name: "get_memory_stats",
  description: "Get statistics about memory usage, access patterns, and system health.",
  inputSchema: {
    type: "object",
    properties: {
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases",
      },
    },
    required: [],
  },
};

export const exportMemoriesTool: Tool = {
  name: "export_memories",
  description: "Export all memories for backup or migration. Supports JSON and CSV formats.",
  inputSchema: {
    type: "object",
    properties: {
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases",
      },
      format: {
        type: "string",
        enum: ["json", "csv"],
        description: "Export format (default: json)",
      },
    },
    required: [],
  },
};

export const importMemoriesTool: Tool = {
  name: "import_memories",
  description: "Import memories in bulk from another system or backup.",
  inputSchema: {
    type: "object",
    properties: {
      memories: {
        type: "array",
        description: "Array of memories to import",
        items: {
          type: "object",
          properties: {
            content: {
              type: "string",
              description: "Memory content",
            },
            memory_type: {
              type: "string",
              description: "Memory type (optional)",
            },
            confidence: {
              type: "number",
              description: "Confidence score (optional)",
            },
            metadata: {
              type: "object",
              description: "Additional metadata (optional)",
            },
          },
          required: ["content"],
        },
      },
      user_id: {
        type: "string",
        description: "Optional: End user ID for B2B use cases",
      },
    },
    required: ["memories"],
  },
};
