/**
 * Benchmark metrics calculations
 */

import type { EvaluationResult, CategoryResult } from './types.js';

/**
 * Calculate accuracy from results
 */
export function calculateAccuracy(results: EvaluationResult[]): number {
  if (results.length === 0) return 0;
  const correct = results.filter(r => r.is_correct).length;
  return (correct / results.length) * 100;
}

/**
 * Calculate Mean Reciprocal Rank (MRR)
 * Note: Requires rank information in results
 */
export function calculateMRR(results: Array<{ rank?: number }>): number {
  if (results.length === 0) return 0;
  
  const sum = results.reduce((acc, r) => {
    if (r.rank && r.rank > 0) {
      return acc + (1 / r.rank);
    }
    return acc;
  }, 0);
  
  return sum / results.length;
}

/**
 * Calculate Recall@K
 */
export function calculateRecallAtK(
  results: Array<{ rank?: number }>,
  k: number
): number {
  if (results.length === 0) return 0;
  const found = results.filter(r => r.rank && r.rank <= k).length;
  return (found / results.length) * 100;
}

/**
 * Calculate average latency
 */
export function calculateAvgLatency(results: EvaluationResult[]): number {
  if (results.length === 0) return 0;
  const total = results.reduce((sum, r) => sum + r.search_latency_ms, 0);
  return total / results.length;
}

/**
 * Generate category summary
 */
export function summarizeCategory(
  categoryName: string,
  results: EvaluationResult[]
): CategoryResult {
  const correct = results.filter(r => r.is_correct).length;
  
  return {
    category: categoryName,
    total: results.length,
    correct,
    accuracy: calculateAccuracy(results),
    mrr: 0, // Would need rank info
    avg_latency_ms: calculateAvgLatency(results),
    results,
  };
}

/**
 * Print results summary to console
 */
export function printSummary(categories: CategoryResult[]): void {
  console.log('\n' + '═'.repeat(60));
  console.log('📊 BENCHMARK RESULTS SUMMARY');
  console.log('═'.repeat(60) + '\n');

  let totalCorrect = 0;
  let totalQuestions = 0;

  for (const cat of categories) {
    const bar = '█'.repeat(Math.round(cat.accuracy / 5));
    console.log(`${cat.category}:`);
    console.log(`  ${bar} ${cat.accuracy.toFixed(1)}% (${cat.correct}/${cat.total})`);
    console.log(`  Avg latency: ${cat.avg_latency_ms.toFixed(0)}ms\n`);
    
    totalCorrect += cat.correct;
    totalQuestions += cat.total;
  }

  const overallAccuracy = (totalCorrect / totalQuestions) * 100;
  console.log('─'.repeat(60));
  console.log(`🏆 OVERALL: ${totalCorrect}/${totalQuestions} (${overallAccuracy.toFixed(1)}%)`);
  console.log('═'.repeat(60) + '\n');
}
