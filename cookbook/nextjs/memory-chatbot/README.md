# Memory Chatbot - Next.js

A modern chatbot with persistent memory built with Next.js, Gemini, and MemoryStack SDK.

## Features

- 💬 Real-time chat interface with modern UI
- 🧠 Persistent memory across sessions
- 🔍 Search past conversations
- 👤 User isolation (each user has their own memory)
- 📊 Memory count display
- ⚡ Server-side API routes

## Setup

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your API keys
npm run dev
```

Then open http://localhost:3000

## Project Structure

```
src/
├── app/
│   ├── page.tsx           # Main chat UI
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Tailwind styles
│   └── api/
│       ├── chat/route.ts          # Chat endpoint (Gemini + Memory)
│       └── memories/
│           ├── search/route.ts    # Memory search
│           └── count/route.ts     # Memory count
```

## How It Works

1. User sends a message
2. API searches MemoryStack for relevant past conversations
3. Context is injected into Gemini prompt
4. Response is generated with personalization
5. Conversation is stored in MemoryStack
6. Memory persists across browser sessions

## API Routes

### POST /api/chat
Send a message and get a response with memory context.

```json
{
  "message": "Hello!",
  "userId": "demo-user"
}
```

### GET /api/memories/search
Search past conversations.

```
/api/memories/search?query=hello&userId=demo-user
```

### GET /api/memories/count
Get memory count for a user.

```
/api/memories/count?userId=demo-user
```

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- Google Gemini AI
- MemoryStack SDK
- Lucide React Icons
