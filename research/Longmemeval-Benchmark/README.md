# LongMemEval Benchmark Evaluation Code

This directory contains all code needed to reproduce our LongMemEval benchmark results.

## Directory Structure

```
eval/
├── README.md                 # This file
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── .env.example              # Environment template
├── data/
│   └── longmemeval_s.json    # Benchmark dataset (500 questions)
├── src/
│   ├── ingest.ts             # Memory ingestion script
│   ├── search.ts             # Search evaluation script
│   ├── evaluate.ts           # LLM-as-Judge evaluation
│   ├── run-benchmark.ts      # Full benchmark runner
│   └── lib/
│       ├── types.ts          # Type definitions
│       ├── api-client.ts     # MemoryStack API client
│       ├── llm-judge.ts      # Semantic equivalence checker
│       └── metrics.ts        # Accuracy/MRR calculations
└── results/                  # Output directory for results
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your API keys:
#   - MEMORYSTACK_API_KEY: Your MemoryStack API key
#   - GEMINI_API_KEY: Google Gemini API key for LLM-as-Judge

# 3. Run full benchmark (ingest + evaluate)
npm run benchmark

# Or run steps separately:
npm run ingest      # Ingest benchmark data
npm run evaluate    # Run evaluation
```

## API Configuration

The scripts connect to the MemoryStack API:

```bash
# .env
MEMORYSTACK_API_KEY=your_api_key
MEMORYSTACK_API_URL=https://api.memorystack.app/v1
GEMINI_API_KEY=your_gemini_api_key
```

Get your API key from [memorystack.app/dashboard](https://memorystack.app/dashboard).

## Memory Scoping

Each question in LongMemEval gets its own `agent_id` for scoped search:
- Question 0 → `agent_id: longmemeval_q0`
- Question 94 → `agent_id: longmemeval_q94`
- etc.

This ensures memories from different questions don't interfere with each other during evaluation.

## Prompt Architecture

**Critical for reproducibility**: Different question categories require different prompts for answer generation. The prompts are implemented in `src/lib/llm-judge.ts`.

| Category | Prompt Type | Key Features |
|----------|-------------|--------------|
| `user` (Q0-Q69) | Generic | Factual recall, counting, detail extraction |
| `multi` (Q70-Q232) | Generic | Same as user, cross-session reasoning |
| `preference` (Q132-Q161) | Preference | Applies user preferences across contexts |
| `temporal` (Q233-Q365) | Temporal | Date calculations with `question_date` reference |
| `knowledge` (Q366-Q443) | Knowledge Update | Handles initial/previous/current state |
| `assistant` (Q444-Q499) | Assistant | Recalls specific conversation details |

### How it works

1. **Search**: Backend returns relevant memories
2. **Answer Generation**: Client-side LLM generates answer using category-specific prompt
3. **Evaluation**: LLM-as-Judge compares generated vs expected answer

### Temporal Questions

Temporal questions (Q233-Q365) require a reference date for calculations. The dataset includes a `question_date` field:

```json
{
  "question": "How many weeks ago did I visit the museum?",
  "question_date": "2023/04/01 (Sat) 08:09",
  "answer": "3"
}
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run ingest` | Ingest all 500 questions into MemoryStack |
| `npm run ingest -- --category=user` | Ingest specific category only |
| `npm run ingest -- --from=0 --to=50` | Ingest questions 0-50 only |
| `npm run evaluate` | Run search evaluation on all categories |
| `npm run evaluate -- --category=temporal` | Evaluate specific category |
| `npm run search -- --question=5` | Run search test for question 5 |
| `npm run search -- --from=0 --to=10` | Run search test for questions 0-10 |
| `npm run benchmark` | Full pipeline: ingest → evaluate → report |

## Categories

| Category | Questions | Range |
|----------|-----------|-------|
| `user` | Single-Session User | Q0-Q69 |
| `multi` | Multi-Session | Q70-Q232 |
| `preference` | Single-Session Preference | Q132-Q161 |
| `temporal` | Temporal Reasoning | Q233-Q365 |
| `knowledge` | Knowledge Update | Q366-Q443 |
| `assistant` | Single-Session Assistant | Q444-Q499 |

## Expected Results

Overall accuracy: **92.6%**

| Category | Accuracy |
|----------|----------|
| Single-Session User | 98.6% |
| Multi-Session | 89.5% |
| Single-Session Preference | 93.3% |
| Temporal Reasoning | 90.2% |
| Knowledge Update | 97.4% |
| Single-Session Assistant | 91.1% |

## Configuration

Key parameters in `src/lib/config.ts`:

```typescript
export const SEARCH_CONFIG = {
  use_query_expansion: true,
  use_relationships: true,
  use_reranking: true,
  limit: 30,
};
```

## Citation

```bibtex
@misc{memorystack2025,
  title={MemoryStack: Multi-Stage Retrieval for Long-Term AI Memory},
  author={MemoryStack Labs},
  year={2025}
}
```
