/**
 * LongMemEval Data Ingestion Script
 * 
 * Ingests benchmark data into MemoryStack for evaluation.
 * 
 * Usage:
 *   npm run ingest                    # Ingest all categories
 *   npm run ingest -- --category=user # Ingest specific category
 *   npm run ingest -- --from=0 --to=50 # Ingest questions 0-50 only
 *   npm run ingest -- --clean         # Clean existing data first
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { createClient } from './lib/api-client.js';
import { CATEGORIES, type Question, type CategoryKey } from './lib/types.js';

// Configuration
const DATA_PATH = path.join(import.meta.dirname, '../data/longmemeval_s.json');
const BATCH_SIZE = 50;
const DELAY_MS = 100;

/**
 * Parse command line arguments
 */
function parseArgs(): { category?: CategoryKey; clean: boolean; from?: number; to?: number } {
  const args = process.argv.slice(2);
  let category: CategoryKey | undefined;
  let clean = false;
  let from: number | undefined;
  let to: number | undefined;

  for (const arg of args) {
    if (arg.startsWith('--category=')) {
      category = arg.split('=')[1] as CategoryKey;
    }
    if (arg === '--clean') {
      clean = true;
    }
    if (arg.startsWith('--from=')) {
      from = parseInt(arg.split('=')[1], 10);
    }
    if (arg.startsWith('--to=')) {
      to = parseInt(arg.split('=')[1], 10);
    }
  }

  return { category, clean, from, to };
}

/**
 * Load benchmark dataset
 */
function loadDataset(): Question[] {
  if (!fs.existsSync(DATA_PATH)) {
    console.error(`❌ Dataset not found at: ${DATA_PATH}`);
    console.error('   Please copy longmemeval_s.json to the data/ directory');
    process.exit(1);
  }

  const data = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(data);
}

/**
 * Get questions for a specific category with their original indices
 */
function getQuestionsForCategory(
  questions: Question[],
  categoryKey: CategoryKey
): Array<{ question: Question; index: number }> {
  const category = CATEGORIES[categoryKey];

  if ('ranges' in category) {
    return questions
      .map((q, idx) => ({ question: q, index: idx }))
      .filter(({ index }) => {
        return category.ranges.some(([start, end]) => index >= start && index <= end);
      });
  }

  return questions
    .map((q, idx) => ({ question: q, index: idx }))
    .filter(({ index }) => index >= category.start && index <= category.end);
}

/**
 * Extract memories from a question's sessions
 * Each question gets its own agent_id for scoped search
 * 
 * NOTE: We insert ALL messages (both user AND assistant) for ALL categories.
 * The filtering by source_role happens at SEARCH TIME in ultimate-search.ts:
 * - Categories 1-5 (Q0-Q443): Search filters to source_role='user' only
 * - Category 6 (Q444-Q499): Search includes both (or filters to source_role='assistant')
 */
function extractMemories(question: Question, questionIndex: number): Array<{
  content: string;
  session_id: string;
  agent_id: string;
  metadata: Record<string, any>;
}> {
  const agentId = `longmemeval_q${questionIndex}`;
  const memories: Array<{
    content: string;
    session_id: string;
    agent_id: string;
    metadata: Record<string, any>;
  }> = [];

  for (const session of question.sessions) {
    for (const message of session.messages) {
      // Insert ALL messages - filtering happens at search time based on category
      memories.push({
        content: message.content,
        session_id: session.session_id,
        agent_id: agentId,
        metadata: {
          question_id: question.question_id,
          question_index: questionIndex,
          source_role: message.role,
          timestamp: message.timestamp,
        },
      });
    }
  }

  return memories;
}

/**
 * Ingest a single category
 */
async function ingestCategory(
  client: ReturnType<typeof createClient>,
  categoryKey: CategoryKey,
  questions: Question[]
): Promise<{ ingested: number; failed: number }> {
  const category = CATEGORIES[categoryKey];
  const categoryQuestions = getQuestionsForCategory(questions, categoryKey);

  console.log(`\n📦 Ingesting: ${category.name}`);
  console.log(`   Questions: ${categoryQuestions.length}`);
  console.log(`   Message types: user + assistant (filtering at search time)`);

  let totalIngested = 0;
  let totalFailed = 0;

  for (let i = 0; i < categoryQuestions.length; i++) {
    const { question, index } = categoryQuestions[i];
    const memories = extractMemories(question, index);

    process.stdout.write(`\r   [${i + 1}/${categoryQuestions.length}] Q${index}: ${memories.length} memories`);

    // Batch insert
    for (let j = 0; j < memories.length; j += BATCH_SIZE) {
      const batch = memories.slice(j, j + BATCH_SIZE);

      try {
        const result = await client.createMemoriesBatch(batch);
        totalIngested += result.created;
        totalFailed += result.failed;
      } catch (error: any) {
        console.error(`\n   ❌ Batch failed: ${error.message}`);
        totalFailed += batch.length;
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, DELAY_MS));
    }
  }

  console.log(`\n   ✅ Ingested: ${totalIngested}, Failed: ${totalFailed}`);
  return { ingested: totalIngested, failed: totalFailed };
}

/**
 * Main function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║         LONGMEMEVAL DATA INGESTION                         ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  const { category, clean, from, to } = parseArgs();
  const client = createClient();

  // Load dataset
  console.log(`\n📂 Loading dataset from: ${DATA_PATH}`);
  let questions = loadDataset();
  console.log(`   Loaded ${questions.length} questions`);

  // Filter by --from and --to if specified
  if (from !== undefined || to !== undefined) {
    const startIdx = from ?? 0;
    const endIdx = to ?? questions.length - 1;
    console.log(`   Filtering to questions ${startIdx}-${endIdx}`);

    // Create a sparse array with original indices preserved
    const filteredQuestions: Question[] = [];
    for (let i = startIdx; i <= endIdx && i < questions.length; i++) {
      filteredQuestions[i] = questions[i];
    }
    questions = filteredQuestions;
  }

  // Clean existing data if requested
  if (clean) {
    console.log('\n🧹 Cleaning existing memories...');
    await client.deleteAllMemories();
    console.log('   Done');
  }

  // Determine categories to ingest
  const categoriesToIngest = category
    ? [category]
    : (Object.keys(CATEGORIES) as CategoryKey[]);

  console.log(`\n🎯 Categories to ingest: ${categoriesToIngest.join(', ')}`);

  // Ingest each category
  let totalIngested = 0;
  let totalFailed = 0;

  for (const cat of categoriesToIngest) {
    const result = await ingestCategory(client, cat, questions);
    totalIngested += result.ingested;
    totalFailed += result.failed;
  }

  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📊 INGESTION COMPLETE');
  console.log('═'.repeat(60));
  console.log(`   Total ingested: ${totalIngested}`);
  console.log(`   Total failed: ${totalFailed}`);

  const memoryCount = await client.getMemoryCount();
  console.log(`   Current memory count: ${memoryCount}`);
  console.log('═'.repeat(60) + '\n');
}

main().catch(console.error);
