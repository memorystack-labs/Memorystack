/**
 * Quick Search Test Script
 * 
 * Test search functionality without full evaluation.
 * Useful for debugging and quick checks.
 * 
 * Usage:
 *   npm run search -- "What is my commute time?"
 *   npm run search -- --question=5
 *   npm run search -- --from=0 --to=10   # Search questions 0-10
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { createClient } from './lib/api-client.js';
import type { Question } from './lib/types.js';

const DATA_PATH = path.join(import.meta.dirname, '../data/longmemeval_s.json');

/**
 * Parse command line arguments
 */
function parseArgs(): { query?: string; questionIndex?: number; from?: number; to?: number } {
  const args = process.argv.slice(2);
  let query: string | undefined;
  let questionIndex: number | undefined;
  let from: number | undefined;
  let to: number | undefined;

  for (const arg of args) {
    if (arg.startsWith('--question=')) {
      questionIndex = parseInt(arg.split('=')[1], 10);
    } else if (arg.startsWith('--from=')) {
      from = parseInt(arg.split('=')[1], 10);
    } else if (arg.startsWith('--to=')) {
      to = parseInt(arg.split('=')[1], 10);
    } else if (!arg.startsWith('--')) {
      query = arg;
    }
  }

  return { query, questionIndex, from, to };
}

/**
 * Main function
 */
async function main() {
  const { query, questionIndex, from, to } = parseArgs();
  const client = createClient();

  // Load questions dataset for --question, --from, --to modes
  const data = fs.readFileSync(DATA_PATH, 'utf-8');
  const questions: Question[] = JSON.parse(data);

  // Handle range mode (--from / --to)
  if (from !== undefined || to !== undefined) {
    const startIdx = from ?? 0;
    const endIdx = to ?? questions.length - 1;

    if (startIdx < 0 || endIdx >= questions.length || startIdx > endIdx) {
      console.error(`❌ Invalid range: ${startIdx}-${endIdx}`);
      console.error(`   Valid range: 0-${questions.length - 1}`);
      process.exit(1);
    }

    console.log(`🔍 Running search on questions ${startIdx}-${endIdx}\n`);

    for (let i = startIdx; i <= endIdx; i++) {
      const question = questions[i];
      console.log(`📋 Question ${i}: "${question.question}"`);
      console.log(`   Expected: "${question.answer}"`);

      const result = await client.search(question.question, {
        agent_id: `longmemeval_q${i}`,
        limit: 10,
      });

      console.log(`   Found ${result.memories.length} memories (${result.latency_ms}ms)`);

      if (result.memories.length > 0) {
        const topMemory = result.memories[0];
        const content = topMemory.content.length > 100
          ? topMemory.content.substring(0, 100) + '...'
          : topMemory.content;
        console.log(`   Top: ${content}`);
      }
      console.log('');
    }
    return;
  }

  let searchQuery: string;
  let expectedAnswer: string | undefined;

  if (questionIndex !== undefined) {
    if (questionIndex < 0 || questionIndex >= questions.length) {
      console.error(`❌ Invalid question index: ${questionIndex}`);
      console.error(`   Valid range: 0-${questions.length - 1}`);
      process.exit(1);
    }

    const question = questions[questionIndex];
    searchQuery = question.question;
    expectedAnswer = question.answer;

    console.log(`📋 Question ${questionIndex}:`);
    console.log(`   "${searchQuery}"`);
    console.log(`   Expected: "${expectedAnswer}"\n`);
  } else if (query) {
    searchQuery = query;
    console.log(`🔍 Query: "${searchQuery}"\n`);
  } else {
    console.error('Usage:');
    console.error('  npm run search -- "your query here"');
    console.error('  npm run search -- --question=5');
    console.error('  npm run search -- --from=0 --to=10');
    process.exit(1);
  }

  // Perform search
  console.log('Searching...\n');

  const result = await client.search(searchQuery, {
    limit: 10,
  });

  console.log(`Found ${result.memories.length} memories (${result.latency_ms}ms)\n`);
  console.log('─'.repeat(60));

  for (let i = 0; i < result.memories.length; i++) {
    const memory = result.memories[i];
    const content = memory.content.length > 200
      ? memory.content.substring(0, 200) + '...'
      : memory.content;

    console.log(`[${i + 1}] ${content}`);
    if (memory.similarity) {
      console.log(`    Score: ${memory.similarity.toFixed(4)}`);
    }
    if (memory.session_id) {
      console.log(`    Session: ${memory.session_id}`);
    }
    console.log('');
  }

  console.log('─'.repeat(60));
}

main().catch(console.error);
