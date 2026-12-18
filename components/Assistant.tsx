'use client';
import { useEffect, useState } from 'react';
import { askAgent, willUseByok } from '@/lib/ai-client';
import { SHARED_HINT } from '@/lib/byok';
import type { AgentResult } from '@/lib/types';
import { AnswerText } from './AnswerText';
import { ModeBadge } from './ModeBadge';

const EXAMPLES = [
  'Which 3-bed Dallas listings under $500k are there, and which brokerage has the most?',
  '3-bed homes under $400k in Austin and who lists them',
  'Show me 4+ bedroom homes in Houston under $1m',
];

export function Assistant() {
  const [question, setQuestion] = useState(EXAMPLES[0]);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [shared, setShared] = useState(false);
  const [result, setResult] = useState<(AgentResult & { question: string }) | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t0 = Date.now();
    const id = setInterval(() => setElapsed(Math.round((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(id);
  }, [busy]);

  async function ask(e?: React.FormEvent) {
    e?.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true); setElapsed(0); setResult(null); setShared(!willUseByok());
    try { setResult({ ...(await askAgent(q)), question: q }); } finally { setBusy(false); }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={ask} className="card space-y-3 p-5 lg:col-span-2">
        <label htmlFor="q" className="label">Ask the assistant</label>
        <textarea id="q" rows={4} className="input" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} />
        <button className="btn w-full justify-center" disabled={busy || !question.trim()}>{busy ? `Thinking… ${elapsed}s` : 'Ask'}</button>
        <div className="space-y-1 pt-2">
          <p className="label">Try</p>
          {EXAMPLES.map((ex) => (
            <button type="button" key={ex} onClick={() => setQuestion(ex)} className="block w-full rounded-md px-2 py-1 text-left text-sm text-slate-600 hover:bg-slate-100">{ex}</button>
          ))}
        </div>
      </form>

      <section className="space-y-4 lg:col-span-3">
        {busy && (
          <div className="card p-5 text-sm">
            {shared
              ? <p className="text-sky-800">{SHARED_HINT} <span className="text-slate-500">({elapsed}s — planning tool calls, then writing the answer)</span></p>
              : <p className="animate-pulse text-slate-600">Calling your model with tools…</p>}
          </div>
        )}
        {!busy && !result && (
          <div className="card p-8 text-center text-sm text-slate-500">Answers appear here with the full tool-call trace. Cited listing ids are clickable.</div>
        )}
        {result && (
          <>
            <div className="card space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-500">“{result.question}”</p>
                <ModeBadge mode={result.mode} />
              </div>
              <div data-testid="agent-answer" className="whitespace-pre-line leading-relaxed"><AnswerText text={result.answer} /></div>
              {result.note && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{result.note}</p>}
            </div>
            <details open className="card p-5">
              <summary className="cursor-pointer font-semibold">Agent trace · {result.trace.length} tool call{result.trace.length === 1 ? '' : 's'}</summary>
              {result.trace.length === 0 ? <p className="mt-3 text-sm text-slate-500">The model answered without calling a tool.</p> : (
                <ol className="mt-3 space-y-2">
                  {result.trace.map((s, i) => (
                    <li key={i} data-testid="trace-step" className="rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100">
                      <span className="text-slate-400">{i + 1}.</span> <span className="text-emerald-300">{s.tool}</span>({JSON.stringify(s.args)})
                      <span className="text-slate-400"> → </span>
                      <span className={s.error ? 'text-rose-300' : 'text-amber-200'}>{s.error ? `error: ${s.error}` : `${s.count} result${s.count === 1 ? '' : 's'}`}</span>
                    </li>
                  ))}
                </ol>
              )}
            </details>
          </>
        )}
      </section>
    </div>
  );
}
