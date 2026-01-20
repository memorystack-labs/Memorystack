/**
 * LongMemEval Benchmark Types
 */

export interface Question {
  question_id: string;
  question: string;
  answer: string;
  answer_session_ids: string[];
  haystack_session_ids: string[];
  sessions: Session[];
  question_date?: string; // Reference date for temporal questions (e.g., "2023/04/01 (Sat) 08:09")
}

export interface Session {
  session_id: string;
  messages: Message[];
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface Memory {
  id: string;
  content: string;
  session_id?: string;
  metadata?: Record<string, any>;
  similarity?: number;
}

export interface SearchResult {
  memories: Memory[];
  latency_ms: number;
}

export interface EvaluationResult {
  question_id: string;
  question: string;
  expected_answer: string;
  generated_answer: string;
  is_correct: boolean;
  search_latency_ms: number;
  generation_latency_ms: number;
  memories_retrieved: number;
}

export interface CategoryResult {
  category: string;
  total: number;
  correct: number;
  accuracy: number;
  mrr: number;
  avg_latency_ms: number;
  results: EvaluationResult[];
}

export interface BenchmarkReport {
  timestamp: string;
  total_questions: number;
  total_correct: number;
  overall_accuracy: number;
  categories: CategoryResult[];
  config: SearchConfig;
}

export interface SearchConfig {
  use_query_expansion: boolean;
  use_relationships: boolean;
  use_reranking: boolean;
  limit: number;
  agent_id?: string;  // Required for scoped search (each question has its own agent_id)
}

export const CATEGORIES = {
  user: { name: 'Single-Session User', start: 0, end: 69 },
  multi: { name: 'Multi-Session', ranges: [[70, 131], [162, 232]] as [number, number][] },
  preference: { name: 'Single-Session Preference', start: 132, end: 161 },
  temporal: { name: 'Temporal Reasoning', start: 233, end: 365 },
  knowledge: { name: 'Knowledge Update', start: 366, end: 443 },
  assistant: { name: 'Single-Session Assistant', start: 444, end: 499 },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
