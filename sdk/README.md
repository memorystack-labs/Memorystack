# MemoryStack SDKs

Official SDKs for MemoryStack - Build AI applications with persistent semantic memory.

## 📦 Available SDKs

### Node.js / TypeScript
- **Location**: `nodejs/`
- **Package**: `@memorystack/sdk`
- **Installation**: `npm install @memorystack/sdk`
- **Documentation**: [nodejs/README.md](nodejs/README.md)

### Python
- **Location**: `python/`
- **Package**: `memorystack`
- **Installation**: `pip install memorystack`
- **Documentation**: [python/README.md](python/README.md)

## 🚀 Quick Start

See [QUICK_START.md](QUICK_START.md) for a 5-minute getting started guide.

## 📚 Documentation

- **[Quick Start](QUICK_START.md)** - Get started in 5 minutes
- **[Node.js README](nodejs/README.md)** - Full Node.js documentation
- **[Python README](python/README.md)** - Full Python documentation

## ✨ Features

### Core Memory
- 🧠 **Semantic Memory**: Store and retrieve contextual information
- 🔍 **Hybrid Search**: Vector similarity + text search
- 🎯 **Smart Ranking**: Automatic importance scoring
- 🔄 **Auto-Consolidation**: Deduplication and merging

### Multi-Agent Systems
- 🤖 **Agent Management**: Create, manage, and delete agents
- 👥 **Team Collaboration**: Organize agents into teams with shared memory
- 🔄 **Agent Handoffs**: Seamless context transfer between agents
- 🏗️ **Agent Patterns**: Pre-built patterns for common workflows
  - Sequential workflows (CrewAI style)
  - Conditional routing (LangGraph style)
  - Autonomous agents (AutoGPT style)
  - Team collaboration

### Developer Experience
- 📊 **Analytics**: Usage tracking and insights
- 🌐 **Multi-tenant**: B2B and B2C support
- 🔒 **Type Safe**: Full TypeScript and Python type support
- 📖 **Well Documented**: Comprehensive guides and examples

## 🤖 Agent Quick Start

### Node.js
```typescript
import { MemoryStackClient } from '@memorystack/sdk';

const client = new MemoryStackClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://memorystack.app/api/v1'
});

// Add a conversation to memory
const result = await client.addConversation(
  'I love TypeScript',
  'TypeScript is great for type safety!'
);
```

### Python
```python
from memorystack import MemoryStackClient

client = MemoryStackClient(
    api_key='your-api-key',
    base_url='https://memorystack.app/api/v1'
)

# Add a conversation to memory
result = client.add_conversation(
    'I love Python',
    'Python is great for AI!'
)
```

Both SDKs provide:

- ✅ **Simple API** - Easy-to-use methods for memory management
- ✅ **Type Safety** - TypeScript types / Python type hints
- ✅ **Multimodal** - Support for text, images, documents, and audio
- ✅ **B2B & B2C** - Works for both personal and multi-tenant applications
- ✅ **Pagination** - Built-in cursor-based pagination
- ✅ **Error Handling** - Comprehensive error handling
- ✅ **Examples** - Real-world usage examples included

## 🎯 Use Cases

### Chatbots with Memory
Build conversational AI that remembers user preferences and context across sessions.

### Personal Assistants
Create AI assistants that learn from user interactions and provide personalized responses.

### Multi-Tenant SaaS
Build B2B applications where each customer has isolated, persistent memory.

### Knowledge Management
Extract and organize facts from conversations, documents, and multimedia content.

## 📖 Examples

Both SDKs include comprehensive examples:

### Node.js Examples
- `nodejs/examples/basic-usage.ts` - Simple memory operations
- `nodejs/examples/b2b-usage.ts` - Multi-tenant scenarios
- `nodejs/examples/multimodal.ts` - Images, documents, audio

### Python Examples
- `python/examples/basic_usage.py` - Simple memory operations
- `python/examples/b2b_usage.py` - Multi-tenant scenarios
- `python/examples/multimodal.py` - Images, documents, audio

## 🔑 API Key

Get your API key from the dashboard:
1. Navigate to `https://memorystack.app/dashboard/api-keys`
2. Click "Generate New Key"
3. Store securely in environment variables

```bash
# .env
MEMORYSTACK_API_KEY=your_api_key_here
```

## 🛠️ Development

### Node.js SDK

```bash
cd nodejs
npm install
npm run build
npm test
```

### Python SDK

```bash
cd python
pip install -e ".[dev]"
pytest
black .
mypy memorystack
```

## 📦 Publishing

### Node.js

```bash
cd nodejs
npm run build
npm publish
```

### Python

```bash
cd python
python -m build
twine upload dist/*
```

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🆘 Support

- **Documentation**: https://memorystack.app/docs
- **GitHub Issues**: https://github.com/memorystack-labs/memorystack-sdk/issues
- **Email**: support@memorystack.app
- **Discord**: https://discord.gg/dHu5hMXd

## 📊 Comparison

| Feature | Node.js | Python |
|---------|---------|--------|
| Installation | npm | pip |
| Type Safety | TypeScript | Type Hints |
| Async/Await | ✅ | ✅ |
| Multimodal | ✅ | ✅ |
| Error Handling | ✅ | ✅ |
| Examples | ✅ | ✅ |
| Documentation | ✅ | ✅ |

---

Built with ❤️ by MemoryStack

