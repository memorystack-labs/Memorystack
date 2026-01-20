# LLM Judge Metadata Analysis

## Issue Found

The LongMemEval benchmark's LLM judge (`llm-judge.ts`) is **NOT passing all necessary metadata** that would be needed for proper evaluation, especially for temporal and knowledge update questions.

## Comparison with Working Scripts

### 1. **Temporal Questions (Q233-Q365)**

#### ✅ Working Script (`search-temporal-reasoning-llm-judge.ts`)
```typescript
const context = results.slice(0, 30).map((r, i) => {
  const meta = r.metadata || {};
  const metaStr = JSON.stringify({
    date: meta.original_timestamp || meta.session_date,
    mentioned_dates: meta.temporal?.mentioned_dates  // ✅ INCLUDES temporal metadata
  });
  return `[Memory ${i + 1}] ${metaStr}\n${r.content}`;
}).join('\n\n');

const refDateStr = referenceDate ? referenceDate.split(' ')[0] : 'today';
const prompt = `Reference date: ${refDateStr}  // ✅ INCLUDES reference date

Memories:
${context}

Question: ${question}

Answer:`;
```

#### ❌ Benchmark LLM Judge (`llm-judge.ts`)
```typescript
function formatContext(
  memories: Array<{ content: string; session_id?: string; metadata?: Record<string, any> }>,
  limit: number = 15
): string {
  return memories
    .slice(0, limit)
    .map((m, i) => {
      const sessionId = m.session_id || m.metadata?.session_id || 'unknown';
      const timestamp = m.metadata?.timestamp || '';  // ❌ Only basic timestamp
      const header = timestamp
        ? `[Memory ${i + 1}] (Session: ${sessionId}, Timestamp: ${timestamp})`
        : `[Memory ${i + 1}] (Session: ${sessionId})`;
      return `${header}\n${m.content}`;
    })
    .join('\n\n');
}

function getTemporalPrompt(question: string, context: string, referenceDate?: string): string {
  return `You are a personal assistant answering temporal questions based on the user's memories.

REFERENCE DATE ("today" for this question): ${referenceDate || 'Not provided'}

Memories:
${context}  // ❌ Missing temporal.mentioned_dates metadata

Question: ${question}

INSTRUCTIONS:
1. Read the question carefully to understand what temporal information is being asked
2. Search through the memories to find relevant events or information
3. Extract any dates mentioned within the memory content (look for date patterns in the text)  // ❌ Expects LLM to extract dates from text instead of using metadata
...
```

**Missing Metadata:**
- ❌ `temporal.mentioned_dates` - Critical for temporal reasoning
- ❌ `original_timestamp` - Actual event timestamp
- ❌ Only shows basic `timestamp` field

---

### 2. **Knowledge Update Questions (Q366-Q443)**

#### ✅ Working Script (`search-knowledge-update-llm-judge.ts`)
```typescript
const context = results
  .slice(0, 30)
  .map((r, i) => {
    const meta = r.metadata || {};
    const metaStr = JSON.stringify({
      date: meta.session_date || meta.original_timestamp,
      superseded: meta.superseded || false  // ✅ INCLUDES superseded flag
    });
    return `[Memory ${i + 1}] ${metaStr}\n${r.content}`;
  })
  .join('\n\n');
```

#### ❌ Benchmark LLM Judge (`llm-judge.ts`)
```typescript
function formatContext(
  memories: Array<{ content: string; session_id?: string; metadata?: Record<string, any> }>,
  limit: number = 15
): string {
  return memories
    .slice(0, limit)
    .map((m, i) => {
      const sessionId = m.session_id || m.metadata?.session_id || 'unknown';
      const timestamp = m.metadata?.timestamp || '';
      const header = timestamp
        ? `[Memory ${i + 1}] (Session: ${sessionId}, Timestamp: ${timestamp})`
        : `[Memory ${i + 1}] (Session: ${sessionId})`;
      return `${header}\n${m.content}`;  // ❌ No superseded flag
    })
    .join('\n\n');
}

function getKnowledgeUpdatePrompt(question: string, context: string): string {
  return `You are a personal assistant with access to memories from conversations with the user.

Your task: Answer the question about the user's information that may have changed over time.

Memories:
${context}  // ❌ Missing superseded metadata

Question: ${question}

INSTRUCTIONS:
1. READ ALL MEMORIES CAREFULLY - the answer may be in any of them
2. Look for any dates mentioned within the memory content to understand temporal ordering  // ❌ Expects LLM to extract dates from text
3. Analyze the question to determine what is being asked:
   - Words like "initially", "originally", "at first" = asking for the EARLIEST/FIRST value
   - Words like "previous", "was my", "did I have" = asking for the value BEFORE the latest update
   - Words like "currently", "now", "latest" = asking for the MOST RECENT value
...
```

**Missing Metadata:**
- ❌ `superseded` flag - Critical for filtering outdated information
- ❌ `session_date` - For temporal ordering
- ❌ Relies on LLM to infer temporal ordering from text instead of using metadata

---

## Summary of Missing Metadata

| Category | Working Scripts Include | Benchmark LLM Judge Missing |
|----------|------------------------|----------------------------|
| **Temporal** | `temporal.mentioned_dates`, `original_timestamp`, `session_date` | ❌ All temporal metadata |
| **Knowledge Update** | `superseded` flag, `session_date`, `original_timestamp` | ❌ All update tracking metadata |
| **All Categories** | Structured metadata as JSON | ❌ Only basic session_id and timestamp |

## Impact

The benchmark's LLM judge is:
1. **Less accurate** - Missing critical metadata forces the LLM to extract information from text
2. **Less reliable** - Text-based extraction is error-prone compared to structured metadata
3. **Not representative** - Doesn't test the full capability of the system's metadata tracking

## Recommendations

### Fix 1: Update `formatContext()` to include all metadata
```typescript
function formatContext(
  memories: Array<{ content: string; session_id?: string; metadata?: Record<string, any> }>,
  limit: number = 15
): string {
  return memories
    .slice(0, limit)
    .map((m, i) => {
      const meta = m.metadata || {};
      
      // Build comprehensive metadata object
      const metaInfo: Record<string, any> = {
        session_id: m.session_id || meta.session_id,
      };
      
      // Add temporal metadata if present
      if (meta.original_timestamp || meta.session_date) {
        metaInfo.date = meta.original_timestamp || meta.session_date;
      }
      if (meta.temporal?.mentioned_dates) {
        metaInfo.mentioned_dates = meta.temporal.mentioned_dates;
      }
      
      // Add knowledge update metadata if present
      if (meta.superseded !== undefined) {
        metaInfo.superseded = meta.superseded;
      }
      
      const metaStr = JSON.stringify(metaInfo);
      return `[Memory ${i + 1}] ${metaStr}\n${m.content}`;
    })
    .join('\n\n');
}
```

### Fix 2: Update prompts to reference metadata
```typescript
function getTemporalPrompt(question: string, context: string, referenceDate?: string): string {
  return `You are a personal assistant answering temporal questions based on the user's memories.

REFERENCE DATE ("today" for this question): ${referenceDate || 'Not provided'}

Memories (with metadata):
${context}

Question: ${question}

INSTRUCTIONS:
1. Each memory includes metadata with dates and temporal information
2. Use the "mentioned_dates" field to find relevant dates
3. Use the "date" field for the memory's timestamp
4. Calculate temporal differences using the reference date above
5. Be precise with names and dates

Provide your answer:`;
}

function getKnowledgeUpdatePrompt(question: string, context: string): string {
  return `You are a personal assistant with access to memories from conversations with the user.

Memories (with metadata):
${context}

Question: ${question}

INSTRUCTIONS:
1. Each memory includes metadata with "superseded" flag and "date"
2. Memories with "superseded: true" are outdated - use them only for historical context
3. Use the "date" field to understand temporal ordering
4. For "current" questions: use the most recent non-superseded memory
5. For "previous" questions: use the memory before the latest update
6. For "initial" questions: use the earliest memory

Answer:`;
}
```

## Conclusion

The benchmark's LLM judge needs to be updated to pass the same metadata that the working scripts use. This will:
- ✅ Improve accuracy by providing structured metadata
- ✅ Make evaluation more reliable
- ✅ Better represent the system's actual capabilities
- ✅ Align with how the search functions are designed to work
