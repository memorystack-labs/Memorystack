import { NextRequest, NextResponse } from 'next/server';
import { MemoryStackClient } from '@memorystack/sdk';

const memory = new MemoryStackClient({
  apiKey: process.env.MEMORYSTACK_API_KEY!,
  baseUrl: 'https://www.memorystack.app',
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');
    const userId = searchParams.get('userId') || 'demo-user';

    if (!query) {
      return NextResponse.json({ results: [] });
    }

    const result = await memory.searchMemories({
      query,
      userId,
      limit: 5,
      mode: 'hybrid',
    });

    const results = (result.results || []).map((mem: any) => ({
      content: mem.content,
      similarity: mem.similarity || 0,
    }));

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ results: [] });
  }
}
