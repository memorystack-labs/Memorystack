# MemoryStack

[![Website](https://img.shields.io/badge/Website-memorystack.app-purple)](https://memorystack.app)
[![Documentation](https://img.shields.io/badge/Docs-memorystack.app%2Fdocs-blue)](https://memorystack.app/docs)
[![npm](https://img.shields.io/npm/v/@memorystack/sdk)](https://www.npmjs.com/package/@memorystack/sdk)
[![PyPI](https://img.shields.io/pypi/v/memorystack)](https://pypi.org/project/memorystack/)

**The adaptive memory layer for AI applications.** Build AI agents that learn, remember, and evolve.

## 🧠 What is MemoryStack?

MemoryStack is more than storage — it's a complete cognitive memory system:

- **Importance Scoring** - Automatically identifies what matters
- **Contradiction Detection** - Resolves conflicts and updates beliefs
- **Memory Consolidation** - Merges duplicates and removes redundancy
- **Temporal Decay** - Simulates natural forgetting (protects important memories)
- **Reflection** - Discovers patterns and generates insights

Unlike traditional memory systems that just remember facts, MemoryStack **learns and adapts**.

## 📦 What's Included

| Package | Description | Installation |
|---------|-------------|--------------|
| [SDK - Node.js](./sdk/nodejs/) | TypeScript/JavaScript SDK | `npm install @memorystack/sdk` |
| [SDK - Python](./sdk/python/) | Python SDK | `pip install memorystack` |
| [MCP Server](./mcp-server/) | Model Context Protocol server for Claude, Cursor, Kiro | `npx @memorystack/mcp-server` |
| [Cookbook](./cookbook/) | Real-world examples and recipes | See examples |
| [Eval](./research/Longmemeval-Benchmark/) | LongMemEval benchmark evaluation framework | See eval README |
| [Research](./research/) | Academic paper and methodology | LaTeX source |

## 🚀 Quick Start

### Get Your API Key

1. Sign up at [memorystack.app](https://memorystack.app)
2. Go to [Dashboard → API Keys](https://memorystack.app/dashboard/api-keys)
3. Generate and copy your API key

### Node.js / TypeScript

```bash
npm install @memorystack/sdk
```

```typescript
import { MemoryStackClient } from '@memorystack/sdk';

const client = new MemoryStackClient({
  apiKey: process.env.MEMORYSTACK_API_KEY
});

// Store a memory
await client.add('User prefers dark mode and TypeScript');

// Search memories
const results = await client.search('user preferences');
```

### Python

```bash
pip install memorystack
```

```python
from memorystack import MemoryStackClient

client = MemoryStackClient(api_key=os.environ['MEMORYSTACK_API_KEY'])

# Store a memory
client.add('User prefers dark mode and Python')

# Search memories
results = client.search('user preferences')
```

### MCP Server (Claude Desktop, Cursor, Kiro)

```json
{
  "mcpServers": {
    "memorystack": {
      "command": "npx",
      "args": ["@memorystack/mcp-server"],
      "env": {
        "MEMORYSTACK_API_KEY": "your_api_key"
      }
    }
  }
}
```

## ✨ Features

### Core Memory
- 🔍 **Hybrid Search** - Vector similarity + text search with RRF ranking
- 🎯 **Smart Ranking** - Automatic importance scoring
- 🔄 **Auto-Consolidation** - Deduplication and merging
- 📊 **Analytics** - Usage tracking and insights

### Multi-Agent Systems
- 🤖 **Agent Management** - Create, manage, and organize agents
- 👥 **Team Collaboration** - Shared memory across agent teams
- 🔄 **Agent Handoffs** - Seamless context transfer between agents
- 🏗️ **Workflow Patterns** - Sequential, conditional, autonomous

### Enterprise Ready
- 🌐 **Multi-tenant** - B2B and B2C support with user isolation
- 🔒 **Security** - API key auth, rate limiting, GDPR-compliant
- 📈 **Scalable** - Built on Supabase + pgvector + Neo4j

## 📚 Documentation

- **[Quick Start](https://memorystack.app/docs/quickstart)** - Get started in 5 minutes
- **[API Reference](https://memorystack.app/docs/api-reference/memories)** - Full API documentation
- **[Integrations](https://memorystack.app/docs/integrations)** - LangChain, CrewAI, OpenAI, Gemini
- **[Use Cases](https://memorystack.app/use-cases)** - Real-world applications

## 🎯 Use Cases

- **Chatbots** - Remember user preferences across sessions
- **Personal Assistants** - Learn from interactions over time
- **Multi-Agent Systems** - Share context between specialized agents
- **Customer Support** - Track customer history and preferences
- **Education** - Adaptive tutoring that learns student patterns

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

## 🔗 Links

- 🌐 **Website**: https://memorystack.app
- 📚 **Documentation**: https://memorystack.app/docs
- 💰 **Pricing**: https://memorystack.app/pricing
- 🐛 **Issues**: https://github.com/memorystack-labs/memorystack/issues
- 💬 **Discord**: https://discord.gg/dHu5hMXd

---

**Built with ❤️ by [MemoryStack Labs](https://memorystack.app)**
