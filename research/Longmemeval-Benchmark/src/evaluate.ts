/**
 * LongMemEval Search Evaluation Script
 * 
 * Evaluates MemoryStack search accuracy using LLM-as-Judge.
 * 
 * Usage:
 *   npm run evaluate                       # Evaluate all categories
 *   npm run evaluate -- --category=user    # Evaluate specific category
 *   npm run evaluate -- --output=results   # Custom output directory
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { createClient } from './lib/api-client.js';
import { generateAnswer, evaluateSemanticEquivalence, getCategoryForQuestion } from './lib/llm-judge.js';
import { summarizeCategory, printSummary } from './lib/metrics.js';
import {
  CATEGORIES,
  type Question,
  type CategoryKey,
  type EvaluationResult,
  type CategoryResult,
  type BenchmarkReport
} from './lib/types.js';

// Configuration
const DATA_PATH = path.join(import.meta.dirname, '../data/longmemeval_s.json');
const DEFAULT_OUTPUT_DIR = path.join(import.meta.dirname, '../results');

const SEARCH_CONFIG = {

  limit: 30
};

/**
 * Parse command line arguments
 */
function parseArgs(): { category?: CategoryKey; outputDir: string } {
  const args = process.argv.slice(2);
  let category: CategoryKey | undefined;
  let outputDir = DEFAULT_OUTPUT_DIR;

  for (const arg of args) {
    if (arg.startsWith('--category=')) {
      category = arg.split('=')[1] as CategoryKey;
    }
    if (arg.startsWith('--output=')) {
      outputDir = arg.split('=')[1];
    }
  }

  return { category, outputDir };
}

/**
 * Load benchmark dataset
 */
function loadDataset(): Question[] {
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
 * Evaluate a single question
 */
async function evaluateQuestion(
  client: ReturnType<typeof createClient>,
  question: Question,
  questionIndex: number
): Promise<EvaluationResult> {
  // Each question has its own agent_id for scoped search
  const agentId = `longmemeval_q${questionIndex}`;

  // Search for relevant memories
  const searchResult = await client.search(question.question, {
    ...SEARCH_CONFIG,
    agent_id: agentId,
  });

  // Generate answer from retrieved memories using category-specific prompts
  const { answer: generatedAnswer, latency_ms: genLatency, category } = await generateAnswer(
    question.question,
    searchResult.memories,
    {
      questionIndex,
      referenceDate: question.question_date, // For temporal questions
    }
  );

  // Evaluate semantic equivalence with category context
  const evaluation = await evaluateSemanticEquivalence(
    question.question,
    generatedAnswer,
    question.answer,
    category
  );

  return {
    question_id: question.question_id,
    question: question.question,
    expected_answer: question.answer,
    generated_answer: generatedAnswer,
    is_correct: evaluation.correct,
    search_latency_ms: searchResult.latency_ms,
    generation_latency_ms: genLatency,
    memories_retrieved: searchResult.memories.length,
  };
}

/**
 * Evaluate a single category
 */
async function evaluateCategory(
  client: ReturnType<typeof createClient>,
  categoryKey: CategoryKey,
  questions: Question[]
): Promise<CategoryResult> {
  const category = CATEGORIES[categoryKey];
  const categoryQuestions = getQuestionsForCategory(questions, categoryKey);

  console.log(`\n🔍 Evaluating: ${category.name}`);
  console.log(`   Questions: ${categoryQuestions.length}`);

  const results: EvaluationResult[] = [];

  for (let i = 0; i < categoryQuestions.length; i++) {
    const { question, index } = categoryQuestions[i];
    process.stdout.write(`\r   [${i + 1}/${categoryQuestions.length}] Q${index}...`);

    try {
      const result = await evaluateQuestion(client, question, index);
      results.push(result);

      // Show progress indicator
      const indicator = result.is_correct ? '✓' : '✗';
      process.stdout.write(` ${indicator}`);
    } catch (error: any) {
      console.error(`\n   ❌ Error on Q${index}: ${error.message}`);
      results.push({
        question_id: question.question_id,
        question: question.question,
        expected_answer: question.answer,
        generated_answer: 'ERROR',
        is_correct: false,
        search_latency_ms: 0,
        generation_latency_ms: 0,
        memories_retrieved: 0,
      });
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  const summary = summarizeCategory(category.name, results);
  console.log(`\n   ✅ Accuracy: ${summary.accuracy.toFixed(1)}% (${summary.correct}/${summary.total})`);

  return summary;
}

/**
 * Save results to file
 */
function saveResults(report: BenchmarkReport, outputDir: string): string {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const filename = `benchmark-${Date.now()}.json`;
  const filepath = path.join(outputDir, filename);

  fs.writeFileSync(filepath, JSON.stringify(report, null, 2));
  return filepath;
}

/**
 * Main function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║         LONGMEMEVAL SEARCH EVALUATION                      ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  const { category, outputDir } = parseArgs();
  const client = createClient();

  // Load dataset
  console.log(`\n📂 Loading dataset...`);
  const questions = loadDataset();
  console.log(`   Loaded ${questions.length} questions`);

  // Check memory count
  const memoryCount = await client.getMemoryCount();
  console.log(`   Memory count: ${memoryCount}`);

  if (memoryCount === 0) {
    console.error('\n❌ No memories found. Run ingestion first: npm run ingest');
    process.exit(1);
  }

  // Determine categories to evaluate
  const categoriesToEvaluate = category
    ? [category]
    : (Object.keys(CATEGORIES) as CategoryKey[]);

  console.log(`\n🎯 Categories to evaluate: ${categoriesToEvaluate.join(', ')}`);
  console.log(`📋 Search config:`, SEARCH_CONFIG);

  // Evaluate each category
  const categoryResults: CategoryResult[] = [];

  for (const cat of categoriesToEvaluate) {
    const result = await evaluateCategory(client, cat, questions);
    categoryResults.push(result);
  }

  // Print summary
  printSummary(categoryResults);

  // Calculate overall stats
  const totalCorrect = categoryResults.reduce((sum, c) => sum + c.correct, 0);
  const totalQuestions = categoryResults.reduce((sum, c) => sum + c.total, 0);

  // Create report
  const report: BenchmarkReport = {
    timestamp: new Date().toISOString(),
    total_questions: totalQuestions,
    total_correct: totalCorrect,
    overall_accuracy: (totalCorrect / totalQuestions) * 100,
    categories: categoryResults,
    config: SEARCH_CONFIG,
  };

  // Save results
  const filepath = saveResults(report, outputDir);
  console.log(`📄 Results saved to: ${filepath}`);
}

main().catch(console.error);
