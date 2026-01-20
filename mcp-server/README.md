# MemoryStack MCP Server

[![Website](https://img.shields.io/badge/Website-memorystack.app-purple)](https://memorystack.app)
[![Documentation](https://img.shields.io/badge/Docs-memorystack.app%2Fdocs-blue)](https://memorystack.app/docs)
[![npm](https://img.shields.io/npm/v/@memorystack/mcp-server)](https://www.npmjs.com/package/@memorystack/mcp-server)

Official [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for [MemoryStack](https://memorystack.app) - the semantic memory layer for AI applications. Works with Claude Desktop, Cursor, Kiro, and other MCP-compatible clients.

## 🧠 What is MemoryStack?

MemoryStack is an adaptive memory layer that goes beyond simple storage and retrieval. It implements a complete cognitive cycle:

1. **Importance Scoring** - Automatically identifies what matters
2. **Contradiction Detection** - Resolves conflicts and updates beliefs
3. **Memory Consolidation** - Merges duplicates and removes redundancy
4. **Temporal Decay** - Simulates natural forgetting (protects important memories)
5. **Reflection** - Discovers patterns and generates insights

Unlike traditional memory systems (Mem0, Zep) that just remember facts, MemoryStack **learns and adapts** from your data.

## 🚀 Features

### Core Memory Operations
- **Create Memory** - Store facts, preferences, observations with automatic importance scoring
- **Search Memories** - Hybrid retrieval (vector + text) for best accuracy
- **List Memories** - Browse with pagination and filtering
- **Update/Delete** - Modify or remove memories (GDPR-compliant soft delete)

### Advanced Intelligence

- **Lineage Tracking** - Full provenance chain for every memory

### Analytics & Management
- **Memory Stats** - Usage patterns and system health
- **Export/Import** - Backup and migration support (JSON/CSV)

## 📦 Installation

### Via npm (Recommended)

```bash
npm install -g @memorystack/mcp-server
```

### Via npx (No Installation)

```bash
npx @memorystack/mcp-server
```

### From Source

```bash
git clone https://github.com/memorystack-labs/memorystack-mcp.git
cd memorystack-mcp
npm install
npm run build
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file or set these environment variables:

```bash
# Required: Your MemoryStack API key
MEMORYSTACK_API_KEY=ms_your_api_key_here

# Optional: Custom API URL (defaults to https://memorystack.app)
MEMORYSTACK_BASE_URL=https://memorystack.app

# Optional: Default user ID for B2B use cases
MEMORYSTACK_USER_ID=alice_123
```

### Get Your API Key

1. Sign up at [memorystack.app](https://memorystack.app)
2. Go to [Dashboard → API Keys](https://memorystack.app/dashboard/api-keys)
3. Generate a new API key
4. Copy and save it securely

## 🔧 Usage with Claude Desktop

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS or `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "memorystack": {
      "command": "npx",
      "args": ["@memorystack/mcp-server"],
      "env": {
        "MEMORYSTACK_API_KEY": "ms_your_api_key_here"
      }
    }
  }
}
```

Restart Claude Desktop and you'll see MemoryStack tools available!

## 🔧 Usage with Cursor

Add to your Cursor MCP settings (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "memorystack": {
      "command": "npx",
      "args": ["@memorystack/mcp-server"],
      "env": {
        "MEMORYSTACK_API_KEY": "ms_your_api_key_here"
      }
    }
  }
}
```

## 🔧 Usage with Kiro

Add to your Kiro MCP settings (`.kiro/settings/mcp.json`):

```json
{
  "mcpServers": {
    "memorystack": {
      "command": "npx",
      "args": ["@memorystack/mcp-server"],
      "env": {
        "MEMORYSTACK_API_KEY": "ms_your_api_key_here"
      }
    }
  }
}
```

## 🛠️ Available Tools

### 1. create_memory
Store a new memory with automatic fact extraction, embedding generation, importance scoring, and contradiction detection.

```typescript
{
  content: "I prefer coffee over tea",
  user_id: "alice_123", // Optional for B2B
  memory_type: "preference", // Optional
  confidence: 0.9, // Optional
  metadata: { source: "conversation" } // Optional
}
```

### 2. search_memories
Search using hybrid retrieval (vector + text) for best accuracy.

```typescript
{
  query: "What are my coffee preferences?",
  limit: 10,
  mode: "hybrid", // or "vector" or "text"
  memory_type: "preference", // Optional filter
  min_confidence: 0.7 // Optional threshold
}
```

### 3. list_memories
Browse memories with pagination.

```typescript
{
  limit: 20,
  order: "desc",
  memory_type: "fact",
  min_confidence: 0.5
}
```

### 4. reflect_on_memories
Run reflection analysis to discover patterns and generate insights.

```typescript
{
  time_window_days: 7,
  analysis_depth: "deep", // or "shallow"
  dry_run: false,
  min_pattern_strength: 0.7
}
```

**Example Output:**
```
Pattern: User has morning coffee routine between 7:45-8:15am on weekdays
Type: habit
Strength: 0.92
Insight: "User's beverage preference evolved from tea to coffee over 3 weeks"
```

### 5. get_memory_lineage
Get the complete provenance chain for a memory.

```typescript
{
  memory_id: "uuid-123"
}
```

### 6. consolidate_memories
Manually trigger memory consolidation (normally runs daily).

```typescript
{
  dry_run: true, // Preview without applying
  similarity_threshold: 0.90
}
```

### 7. get_memory_stats
Get statistics about memory usage and access patterns.

```typescript
{
  user_id: "alice_123" // Optional
}
```

### 8. export_memories / import_memories
Backup and restore memories.

```typescript
// Export
{
  format: "json", // or "csv"
  user_id: "alice_123"
}

// Import
{
  memories: [
    { content: "Fact 1", memory_type: "fact" },
    { content: "Fact 2", confidence: 0.9 }
  ],
  user_id: "alice_123"
}
```

## 💡 Example Use Cases

### Personal AI Assistant
```
User: "Remember that I prefer working in the morning"
AI: [Uses create_memory to store preference]

User: "What time do I usually work?"
AI: [Uses search_memories to find work patterns]
AI: [Uses reflect_on_memories to discover: "User has consistent morning work routine 8am-12pm"]
```

### Customer Support Bot
```
Agent: "Customer prefers email communication"
[Stores with user_id: "customer_123"]

Agent: "What do we know about this customer?"
[Searches memories for customer_123]
[Finds: preferences, past issues, communication style]
```

### Learning Assistant
```
Student: "I'm learning Python"
[Stores as skill development memory]

[After 2 weeks of Python memories]
[Reflection discovers: "User progressed from beginner to intermediate Python"]
[Generates insight: "Focus on advanced topics like async/await"]
```

## 🧪 Testing

### Test the MCP Server Directly

```bash
# Build first
npm run build

# Run with test environment
MEMORYSTACK_API_KEY=your_key \
MEMORYSTACK_BASE_URL=https://your-deployment.vercel.app \
node dist/index.js
```

The server will start on stdio and wait for MCP protocol messages.

### Test with Claude Desktop

See **[test-claude-desktop.md](./test-claude-desktop.md)** for step-by-step testing instructions including:
- 10 comprehensive test scenarios
- Expected behaviors for each test
- Troubleshooting common issues
- Success checklist

### Quick Test Commands

Once integrated with Claude Desktop or Kiro IDE, try these:

1. **Create Memory:** "Remember that I prefer TypeScript over JavaScript"
2. **Search:** "What programming language do I prefer?"
3. **Stats:** "How many memories do I have?"
4. **List:** "Show me my recent memories"
5. **Patterns:** "Analyze patterns in my memories"

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    MCP Client (Claude, Cursor)               │
└─────────────────────────────────────────────────────────────┘
                            ↓ MCP Protocol (stdio)
┌─────────────────────────────────────────────────────────────┐
│                    Memorystack MCP Server                   │
│  • Tool definitions (14 tools)                               │
│  • Request validation (Zod schemas)                          │
│  • HTTP client wrapper                                       │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTPS + Bearer Auth
┌─────────────────────────────────────────────────────────────┐
│                   Memorystack                    │
│  • Memory CRUD operations                                    │
│  • Hybrid search (vector + text)                             │
│  • Importance scoring (LLM-based)                            │
│  • Contradiction detection (LLM-based)                       │
│  • Reflection system (pattern learning)                      │
│  • Temporal decay & consolidation                            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Storage Layer                                   │
│  • Supabase (PostgreSQL + pgvector)                          │
│  • Neo4j (Semantic graph)                                    │
│  • Redis (Working memory cache)                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔒 Security

- **API Key Authentication** - All requests require valid API key
- **Rate Limiting** - Automatic usage limits per plan
- **Data Isolation** - Complete multi-tenancy (B2B + B2C)
- **Soft Deletes** - GDPR-compliant data recovery
- **HTTPS Only** - Encrypted communication

## 📊 Why MemoryStack?

**Traditional Memory Systems (Mem0, Zep):**
> "I remember you like coffee"

**MemoryStack:**
> "I learned you have a morning coffee routine between 7:45-8:15am on weekdays. Your preference evolved from tea to coffee over the past month. Would you like me to suggest your usual order at 7:50am tomorrow?"

This is **adaptive learning** - the system doesn't just store facts, it learns patterns, tracks changes, and provides contextual understanding.

## 🔗 Links

- 🌐 **Website**: https://memorystack.app
- 📚 **Documentation**: https://memorystack.app/docs
- 🚀 **Quick Start**: https://memorystack.app/docs/quickstart
- 💡 **Use Cases**: https://memorystack.app/use-cases
- 🔧 **API Reference**: https://memorystack.app/docs/api-reference/memories
- 📖 **MCP Integration Guide**: https://memorystack.app/docs/integrations/mcp
- 💰 **Pricing**: https://memorystack.app/pricing
- 🔑 **Get API Key**: https://memorystack.app/dashboard/api-keys

## 💬 Support

- 📧 Email: support@memorystack.app
- 🐛 Issues: https://github.com/memorystack-labs/memorystack/mcp-server/issues
- 💬 Discord: https://discord.gg/dHu5hMXd

## 🤝 Contributing

Contributions welcome! Please see the [GitHub repository](https://github.com/memorystack-labs/memorystack-mcp) for guidelines.

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

---

**Built with ❤️ by [MemoryStack Labs](https://memorystack.app)**
