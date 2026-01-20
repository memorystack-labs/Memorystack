/**
 * Full LongMemEval Benchmark Runner
 * 
 * Runs the complete benchmark pipeline: ingest → evaluate → report
 * 
 * Usage:
 *   npm run benchmark                      # Full benchmark
 *   npm run benchmark -- --category=user   # Specific category
 *   npm run benchmark -- --skip-ingest     # Skip ingestion (use existing data)
 */

import 'dotenv/config';
import { spawn } from 'child_process';
import path from 'path';

/**
 * Parse command line arguments
 */
function parseArgs(): { category?: string; skipIngest: boolean } {
  const args = process.argv.slice(2);
  let category: string | undefined;
  let skipIngest = false;

  for (const arg of args) {
    if (arg.startsWith('--category=')) {
      category = arg.split('=')[1];
    }
    if (arg === '--skip-ingest') {
      skipIngest = true;
    }
  }

  return { category, skipIngest };
}

/**
 * Run a script and wait for completion
 */
function runScript(script: string, args: string[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['tsx', script, ...args], {
      stdio: 'inherit',
      cwd: path.join(import.meta.dirname, '..'),
      shell: true,
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Script ${script} exited with code ${code}`));
      }
    });

    proc.on('error', reject);
  });
}

/**
 * Main function
 */
async function main() {
  const startTime = Date.now();

  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║         LONGMEMEVAL FULL BENCHMARK                         ║');
  console.log('║         MemoryStack - Reproducibility Suite               ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`\n📅 Started: ${new Date().toISOString()}`);

  const { category, skipIngest } = parseArgs();
  const scriptArgs: string[] = [];

  if (category) {
    scriptArgs.push(`--category=${category}`);
  }

  // Phase 1: Ingestion
  if (!skipIngest) {
    console.log('\n' + '═'.repeat(60));
    console.log('PHASE 1: DATA INGESTION');
    console.log('═'.repeat(60));

    await runScript('src/ingest.ts', ['--clean', ...scriptArgs]);
  } else {
    console.log('\n⏭️  Skipping ingestion (--skip-ingest flag)');
  }

  // Phase 2: Evaluation
  console.log('\n' + '═'.repeat(60));
  console.log('PHASE 2: SEARCH EVALUATION');
  console.log('═'.repeat(60));

  await runScript('src/evaluate.ts', scriptArgs);

  // Summary
  const duration = ((Date.now() - startTime) / 1000 / 60).toFixed(1);

  console.log('\n' + '═'.repeat(60));
  console.log('✅ BENCHMARK COMPLETE');
  console.log('═'.repeat(60));
  console.log(`   Duration: ${duration} minutes`);
  console.log(`   Results: ./results/`);
  console.log('═'.repeat(60) + '\n');
}

main().catch((error) => {
  console.error('\n❌ Benchmark failed:', error.message);
  process.exit(1);
});
