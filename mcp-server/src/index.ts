#!/usr/bin/env node

/**
 * MemoryStack - MCP Server
 * 
 * A sophisticated Model Context Protocol server that exposes MemoryStack's
 * brain-inspired adaptive memory system to AI applications.
 * 
 * Features:
 * - Semantic memory storage and retrieval
 * - Hybrid search (vector + text)
 * - Importance scoring and contradiction detection
 * - Temporal decay and memory consolidation
 * - Pattern reflection and insight generation
 * - Memory lineage and provenance tracking
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { MemoryStackClient } from "./client.js";
import {
  createMemoryTool,
  searchMemoriesTool,
  listMemoriesTool,
  getMemoryTool,
  updateMemoryTool,
  deleteMemoryTool,
  reflectOnMemoriesTool,
  consolidateMemoriesTool,
  getMemoryStatsTool,
  exportMemoriesTool,
  importMemoriesTool,
} from "./tools.js";

const server = new Server(
  {
    name: "memorystack-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Initialize client
let client: MemoryStackClient | null = null;

// Get configuration from environment (support both old and new env var names)
const API_KEY = process.env.MEMORYSTACK_API_KEY || process.env.NEURAL_WEAVE_API_KEY;
const BASE_URL = process.env.MEMORYSTACK_BASE_URL || process.env.NEURAL_WEAVE_BASE_URL || "https://memorystack.app";
const DEFAULT_USER_ID = process.env.MEMORYSTACK_USER_ID || process.env.NEURAL_WEAVE_USER_ID; // Optional: for B2B use cases

if (!API_KEY) {
  console.error("Error: MEMORYSTACK_API_KEY (or NEURAL_WEAVE_API_KEY) environment variable is required");
  console.error("Get your API key at: https://memorystack.app/dashboard/api-keys");
  process.exit(1);
}

client = new MemoryStackClient(API_KEY, BASE_URL);

// Define all available tools
const tools: Tool[] = [
  createMemoryTool,
  searchMemoriesTool,
  listMemoriesTool,
  getMemoryTool,
  updateMemoryTool,
  deleteMemoryTool,
  reflectOnMemoriesTool,
  consolidateMemoriesTool,
  getMemoryStatsTool,
  exportMemoriesTool,
  importMemoriesTool,
];

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  if (!client) {
    throw new Error("MemoryStack client not initialized");
  }

  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "create_memory": {
        const schema = z.object({
          content: z.string().min(1),
          user_id: z.string().optional(),
          memory_type: z.string().optional(),
          confidence: z.number().min(0).max(1).optional(),
          metadata: z.record(z.any()).optional(),
        });
        const params = schema.parse(args);
        const result = await client.createMemory({
          messages: [{ role: "user", content: params.content }],
          user_id: params.user_id || DEFAULT_USER_ID,
          metadata: {
            ...params.metadata,
            memory_type: params.memory_type,
            confidence: params.confidence,
          },
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "search_memories": {
        const schema = z.object({
          query: z.string().min(1),
          user_id: z.string().optional(),
          limit: z.number().min(1).max(50).optional(),
          mode: z.enum(["hybrid", "vector", "text", "graph"]).optional(),
          memory_type: z.string().optional(),
          min_confidence: z.number().min(0).max(1).optional(),
        });
        const params = schema.parse(args);
        const result = await client.searchMemories({
          query: params.query,
          user_id: params.user_id || DEFAULT_USER_ID,
          limit: params.limit,
          mode: params.mode,
          memory_type: params.memory_type,
          min_confidence: params.min_confidence,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "list_memories": {
        const schema = z.object({
          user_id: z.string().optional(),
          limit: z.number().min(1).max(100).optional(),
          cursor: z.string().optional(),
          order: z.enum(["asc", "desc"]).optional(),
          memory_type: z.string().optional(),
          min_confidence: z.number().min(0).max(1).optional(),
        });
        const params = schema.parse(args);
        const result = await client.listMemories({
          user_id: params.user_id || DEFAULT_USER_ID,
          limit: params.limit,
          cursor: params.cursor,
          order: params.order,
          memory_type: params.memory_type,
          min_confidence: params.min_confidence,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_memory": {
        const schema = z.object({
          memory_id: z.string().min(1),
        });
        const params = schema.parse(args);
        const result = await client.getMemory(params.memory_id);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "update_memory": {
        const schema = z.object({
          memory_id: z.string().min(1),
          content: z.string().optional(),
          memory_type: z.string().optional(),
          confidence: z.number().min(0).max(1).optional(),
          metadata: z.record(z.any()).optional(),
        });
        const params = schema.parse(args);
        const result = await client.updateMemory(params.memory_id, {
          content: params.content,
          memory_type: params.memory_type,
          confidence: params.confidence,
          metadata: params.metadata,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "delete_memory": {
        const schema = z.object({
          memory_id: z.string().min(1),
          hard_delete: z.boolean().optional(),
        });
        const params = schema.parse(args);
        const result = await client.deleteMemory(
          params.memory_id,
          params.hard_delete
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "reflect_on_memories": {
        const schema = z.object({
          time_window_days: z.number().min(1).max(90).optional(),
          analysis_depth: z.enum(["shallow", "deep"]).optional(),
          dry_run: z.boolean().optional(),
          min_pattern_strength: z.number().min(0).max(1).optional(),
        });
        const params = schema.parse(args);
        const result = await client.reflectOnMemories({
          timeWindowDays: params.time_window_days,
          analysisDepth: params.analysis_depth,
          dryRun: params.dry_run,
          minPatternStrength: params.min_pattern_strength,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "consolidate_memories": {
        const schema = z.object({
          dry_run: z.boolean().optional(),
          similarity_threshold: z.number().min(0).max(1).optional(),
        });
        const params = schema.parse(args);
        const result = await client.consolidateMemories({
          dryRun: params.dry_run,
          similarityThreshold: params.similarity_threshold,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_memory_stats": {
        const schema = z.object({
          user_id: z.string().optional(),
        });
        const params = schema.parse(args);
        const result = await client.getMemoryStats(
          params.user_id || DEFAULT_USER_ID
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "export_memories": {
        const schema = z.object({
          user_id: z.string().optional(),
          format: z.enum(["json", "csv"]).optional(),
        });
        const params = schema.parse(args);
        const result = await client.exportMemories({
          user_id: params.user_id || DEFAULT_USER_ID,
          format: params.format,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "import_memories": {
        const schema = z.object({
          memories: z.array(
            z.object({
              content: z.string(),
              memory_type: z.string().optional(),
              confidence: z.number().optional(),
              metadata: z.record(z.any()).optional(),
            })
          ),
          user_id: z.string().optional(),
        });
        const params = schema.parse(args);
        const result = await client.importMemories({
          memories: params.memories,
          user_id: params.user_id || DEFAULT_USER_ID,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Invalid arguments: ${JSON.stringify(error.errors)}`);
    }
    throw error;
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MemoryStack MCP Server running on stdio");
  console.error("Documentation: https://memorystack.app/docs/integrations/mcp");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
