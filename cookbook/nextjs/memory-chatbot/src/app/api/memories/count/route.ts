import { NextRequest, NextResponse } from 'next/server';
import { MemoryStackClient } from '@memorystack/sdk';

const memory = new MemoryStackClient({
  apiKey: process.env.MEMORYSTACK_API_KEY!,
  baseUrl: 'https://www.memorystack.app',
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'demo-user';

    const result = await memory.listMemories({ user_id: userId, limit: 100 });
    
    return NextResponse.json({ count: result.count || 0 });
  } catch (error) {
    console.error('Count error:', error);
    return NextResponse.json({ count: 0 });
  }
}
