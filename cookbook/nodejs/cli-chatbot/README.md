# CLI Chatbot with MemoryStack 🧠

An interactive terminal chatbot with persistent memory.

## Features

- 💬 Natural conversation with memory context
- 🔍 Search your memories with semantic search
- 📊 View memory statistics
- 🎨 Beautiful colored terminal output

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Start the chatbot
npm start
```

## Commands

| Command | Description |
|---------|-------------|
| `/search <query>` | Search your memories |
| `/memories` | List recent memories |
| `/stats` | Show usage statistics |
| `/clear` | Clear the screen |
| `/help` | Show help |
| `/quit` | Exit the chatbot |

## Example Session

```
╔════════════════════════════════════════════╗
║   🧠 MemoryStack CLI Chatbot               ║
╚════════════════════════════════════════════╝

👤 You: My name is Alice and I love hiking
🤖 Bot: Nice to meet you, Alice! Hiking is a great way to stay active...

👤 You: What are my hobbies?
🤖 Bot: Based on what you've told me, you love hiking!

👤 You: /search hobbies
🔍 Found 1 memory:
1. User loves hiking

👤 You: /quit
ℹ️  Goodbye! Your memories are safely stored. 👋
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MEMORYSTACK_API_KEY` | Your MemoryStack API key |
| `GEMINI_API_KEY` | Your Google Gemini API key |
| `USER_ID` | User ID for memory isolation (optional) |

## License

MIT
