# Express.js Chat API with MemoryStack 🧠

A REST API chatbot with persistent memory using Express.js and Gemini.

## Features

- 💬 Chat with memory-aware AI responses
- 🔍 Semantic search over memories
- 📊 Usage statistics
- 🗑️ Memory management (list, delete)

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Start the server
npm start
```

## API Endpoints

### POST /chat
Send a message and get an AI response with memory context.

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "My favorite color is blue", "userId": "user_123"}'
```

### GET /search
Search memories semantically.

```bash
curl "http://localhost:3000/search?query=favorite+color&userId=user_123"
```

### GET /memories
List memories for a user.

```bash
curl "http://localhost:3000/memories?userId=user_123&limit=10"
```

### GET /stats
Get memory usage statistics.

```bash
curl http://localhost:3000/stats
```

### DELETE /memories/:id
Delete a specific memory.

```bash
curl -X DELETE http://localhost:3000/memories/memory_id_here
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MEMORYSTACK_API_KEY` | Your MemoryStack API key |
| `GEMINI_API_KEY` | Your Google Gemini API key |
| `PORT` | Server port (default: 3000) |

## License

MIT
