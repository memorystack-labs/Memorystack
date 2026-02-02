# LongMemEval Benchmark Reproducibility Guide

**Version:** 1.0  
**Last Updated:** December 2025  
**System:** MemoryStack

---

## Overview

This guide provides step-by-step instructions to reproduce our LongMemEval benchmark results (92.8% accuracy). 

## Quick Start (Recommended)

For the simplest reproduction, use the self-contained `eval/` directory:

```bash
cd eval/
npm install
cp .env.example .env
# Edit .env with your MemoryStack API key

# Run full benchmark (ingest + evaluate)
npm run benchmark

# Or run steps separately:
npm run ingest      # Ingest data
npm run evaluate    # Run evaluation
```

See `eval/README.md` for detailed instructions.

---

## Prerequisites

### 1. Environment Setup

```bash
# Clone the repository
git clone https://github.com/memorystack-labs/memorystack.git
cd memorystack/eval

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

### 2. Required Environment Variables

```env
# .env
MEMORYSTACK_API_KEY=your_api_key
GEMINI_API_KEY=your_gemini_api_key  # For LLM-as-Judge evaluation
```

Get your API key from [memorystack.app/dashboard](https://memorystack.app/dashboard).

---

## Benchmark Data

### Dataset Location
```
eval/data/longmemeval_s_cleaned.json
```

### Dataset Structure
- **500 questions** across 6 categories
- Each question includes:
  - `question`: The query to test
  - `answer`: Ground truth answer
  - `answer_session_ids`: Session(s) containing the answer
  - `haystack_session_ids`: Distractor sessions (50+)

### Question Category Mapping

| Category | Question Range | Count |
|----------|---------------|-------|
| Single-Session User | Q0-Q69 | 70 |
| Multi-Session | Q70-Q131, Q162-Q232 | 133 |
| Single-Session Preference | Q132-Q161 | 30 |
| Temporal Reasoning | Q233-Q365 | 133 |
| Knowledge Update | Q366-Q443 | 78 |
| Single-Session Assistant | Q444-Q499 | 56 |

---

## Step-by-Step Reproduction

### Phase 1: Data Ingestion

Use the eval scripts to ingest benchmark data:

```bash
cd eval/
npm run ingest
```

This will:
1. Load the LongMemEval dataset
2. Create memories via the MemoryStack API
3. Wait for embeddings to be generated

### Phase 2: Run Evaluation

```bash
npm run evaluate
```

This runs LLM-as-Judge evaluation across all categories.

---

## Evaluation Methodology

### LLM-as-Judge Protocol

Each benchmark follows this evaluation flow:

```typescript
// 1. Search for relevant memories
const searchResults = await memorystack.search(question, {
  limit: 30,
});

// 2. Generate answer using top memories as context
const generatedAnswer = await generateAnswer(question, searchResults.slice(0, 15));

// 3. Evaluate semantic equivalence
const isCorrect = await evaluateSemanticEquivalence(generatedAnswer, groundTruth);
```

### Semantic Equivalence Prompt

```
Compare these two answers for semantic equivalence:
Expected: "${groundTruth}"
Generated: "${generatedAnswer}"

Consider them equivalent if they convey the same meaning, even with:
- Different wording (e.g., "45 minutes" = "0.75 hours")
- Different formats (e.g., "March 15" = "3/15")
- Partial matches for lists (if key items present)

Are they semantically equivalent? Answer only "yes" or "no".
```

---

## Expected Results

### Overall Accuracy: 92.8%

| Category | Expected Accuracy |
|----------|------------------|
| Single-Session User | 98.6% (69/70) |
| Multi-Session | 89.5% (119/133) |
| Single-Session Preference | 93.3% (28/30) |
| Temporal Reasoning | 90.2% (120/133) |
| Knowledge Update | 97.4% (76/78) |
| Single-Session Assistant | 91.1% (51/56) |

### Variance Notes

Results may vary slightly (±2%) due to:
- LLM non-determinism in answer generation
- Embedding model variations

---

## Troubleshooting

### Common Issues

1. **API rate limits**
   - Add delays between requests
   - Use batch operations where available

2. **Search returning zero results**
   - Verify memories were ingested correctly
   - Check API key permissions

3. **Evaluation mismatches**
   - Review the semantic equivalence prompt
   - Some edge cases may require manual review

---

## Contact

For questions about reproducibility:
- GitHub Issues: https://github.com/memorystack-labs/memorystack/issues
- Email: research@memorystack.app

---

## Citation

If you use these benchmark results, please cite:

```bibtex
@misc{memorystack2025,
  title={MemoryStack: Multi-Stage Retrieval for Long-Term AI Memory},
  author={Pandurang Mopgar},
  year={2025},
  url={https://github.com/memorystack-labs/memorystack}
}
```


Node.js v22.16.0
(base) PS C:\Users\admin\Downloads\memos\memorystack\research>  node arc-python-solver.js 2 26
🗄️ Initializing 5-Layer System (Python Domain)...
   L2 Python Skills: 8
   L3 Algorithmic Patterns: 0

🧩 Solving Task: 1b60fb0c
   Attempt 1/3...
   ❌ Verification Failed: Mismatch on Ex 1.
Expected: [[0,0,0,0,0,0,0,0,0,0],[0,0,0,1,1,1,0,0,0,0],[0,0,0,0,1,1,0,0,0,0],[0,0,...
   🤔 Reflecting on failure...
   ⚠️ Could not add strategy: Could not find the 'domain' column of 'meta_sttrategies' in the schema cache
   📝 Added speculative strategy to Layer 4
   📓 Added journal entry to Layer 5 Self-Model
   Attempt 2/3...
   ❌ Verification Failed: Mismatch on Ex 1.
Expected: [[0,0,0,0,0,0,0,0,0,0],[0,0,0,1,1,1,0,0,0,0],[0,0,0,0,1,1,0,0,0,0],[0,0,...
   🤔 Reflecting on failure...
   ⚠️ Could not add strategy: Could not find the 'domain' column of 'meta_sttrategies' in the schema cache
   📝 Added speculative strategy to Layer 4
   📓 Added journal entry to Layer 5 Self-Model
   Attempt 3/3...
   ✅ Code verified on ALL training examples!
   ✅ Stored Python code as new Skill
   🏁 Final Verification: SUCCESS

🧩 Solving Task: 1bfc4729
   Attempt 1/3...
   ❌ Verification Failed: Mismatch on Ex 1.
Expected: [[6,6,6,6,6,6,6,6,6,6],[6,0,0,0,0,0,0,0,0,6],[6,6,6,6,6,6,6,6,6,6],[6,0,...
   🤔 Reflecting on failure...
   ⚠️ Could not add strategy: Could not find the 'domain' column of 'meta_sttrategies' in the schema cache
   📝 Added speculative strategy to Layer 4
   📓 Added journal entry to Layer 5 Self-Model
   Attempt 2/3...
   ✅ Code verified on ALL training examples!
   ✅ Stored Python code as new Skill
   🏁 Final Verification: SUCCESS
