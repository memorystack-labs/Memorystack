import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { MemoryStackClient } from '@memorystack/sdk';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const memory = new MemoryStackClient({
  apiKey: process.env.MEMORYSTACK_API_KEY!,
  baseUrl: 'https://www.memorystack.app',
  agentName: 'nextjs_chatbot',
  agentType: 'conversational',
});

const SYSTEM_PROMPT = `You are a helpful, friendly AI assistant with persistent memory.
You remember past conversations and user preferences.

What you know about this user:
{context}

Guidelines:
- Reference past conversations naturally when relevant
- Be conversational and helpful
- If you learn something new about the user, acknowledge it
- Keep responses concise but informative`;

async function getContext(userId: string, query: string): Promise<string> {
  try {
    const results = await memory.searchMemories({
      query,
      userId,
      limit: 5,
      mode: 'hybrid',
    });

    if (!results.results || results.results.length === 0) {
      return 'No previous conversations found.';
    }

    return results.results
      .map((mem: any) => `• ${mem.content?.substring(0, 200)}`)
      .join('\n');
  } catch (e) {
    console.error('Failed to get context:', e);
    return 'No previous conversations found.';
  }
}

async function storeConversation(
  userId: string,
  userMessage: string,
  assistantMessage: string
): Promise<void> {
  try {
    await memory.addConversation(userMessage, assistantMessage, userId, {
      agent_id: 'agent_nextjs_chatbot',
      source: 'nextjs_app',
    });
  } catch (e) {
    console.error('Failed to store conversation:', e);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message, userId } = await request.json();

    if (!message || !userId) {
      return NextResponse.json(
        { error: 'Message and userId are required' },
        { status: 400 }
      );
    }

    // Get relevant context from memory
    const context = await getContext(userId, message);

    // Build prompt
    const prompt = SYSTEM_PROMPT.replace('{context}', context);
    const fullPrompt = `${prompt}\n\nUser: ${message}\n\nAssistant:`;

    // Generate response with Gemini
    const result = await model.generateContent(fullPrompt);
    const response = result.response.text();

    // Store conversation in memory
    await storeConversation(userId, message, response);

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
