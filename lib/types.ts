export interface TraceStep { tool: string; args: unknown; count: number; error?: string }

/** How an answer was produced — shown to the visitor. */
export type AiMode = 'byok' | 'shared' | 'fallback';

export interface AgentResult { answer: string; trace: TraceStep[]; mode: AiMode; note?: string }
