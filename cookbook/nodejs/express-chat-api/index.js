/**
 * Express.js Chat API with MemoryStack
 * =====================================
 * A REST API chatbot with persistent memory using Express.js and Gemini.
 * 
 * Features:
 * - POST /chat - Send message, get response with memory context
 * - GET /memories - List all memories for a user
 * - GET /search - Search memories semantically
 * - GET /stats - Get memory usage stats
 * 
 * Run: npm start
 */

import 'dotenv/config';
import express from 'express';
import { MemoryStackClient } from '@memorystack/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize clients
const memory = new MemoryStackClient({
  apiKey: process.env.MEMORYSTACK_API_KEY,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

/**
 * POST /chat
 * Send a message and get an AI response with memory context
 * Body: { message: string, userId?: string }
 */
app.post('/chat', async (req, res) => {
  try {
    const { message, userId = 'default_user' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Search for relevant memories
    const memories = await memory.search(message, { userId, limit: 5 });

    // Build context from memories
    const context = memories.results?.length
      ? memories.results.map(m => `- ${m.content}`).join('\n')
      : 'No relevant memories yet.';

    // Generate response with Gemini
    const prompt = `You are a helpful AI assistant with memory. Here's what you remember about this user:
${context}

Respond naturally and reference relevant memories when appropriate. Keep responses concise.

User: ${message}`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    // Store the conversation in memory
    await memory.add(
      [
        { role: 'user', content: message },
        { role: 'assistant', content: reply },
      ],
      { userId, metadata: { source: 'express-chat-api' } }
    );

    res.json({
      reply,
      memoriesUsed: memories.results?.length || 0,
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /memories
 * List memories for a user
 * Query: ?userId=string&limit=number
 */
app.get('/memories', async (req, res) => {
  try {
    const { userId = 'default_user', limit = 20 } = req.query;

    const result = await memory.listMemories({
      user_id: userId,
      limit: parseInt(limit),
    });

    res.json({
      memories: result.results || [],
      count: result.results?.length || 0,
      hasMore: !!result.next_cursor,
    });
  } catch (error) {
    console.error('List memories error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /search
 * Search memories semantically
 * Query: ?query=string&userId=string&limit=number
 */
app.get('/search', async (req, res) => {
  try {
    const { query, userId = 'default_user', limit = 10 } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const result = await memory.search(query, {
      userId,
      limit: parseInt(limit),
    });

    res.json({
      results: result.results || [],
      count: result.results?.length || 0,
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /stats
 * Get memory usage statistics
 */
app.get('/stats', async (req, res) => {
  try {
    const stats = await memory.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /memories/:id
 * Delete a specific memory
 */
app.delete('/memories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await memory.deleteMemory(id);
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Express Chat API running on http://localhost:${PORT}`);
  console.log('\nEndpoints:');
  console.log('  POST /chat     - Send message, get AI response');
  console.log('  GET  /memories - List memories');
  console.log('  GET  /search   - Search memories');
  console.log('  GET  /stats    - Usage statistics');
  console.log('  DELETE /memories/:id - Delete a memory');
});
