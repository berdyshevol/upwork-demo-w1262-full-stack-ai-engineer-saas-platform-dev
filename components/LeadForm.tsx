'use client';
import { useActionState } from 'react';
import { saveLead, type SaveLeadState } from '@/app/actions';

const OPTIONS = [
  { value: 'hot', label: 'Hot', cls: 'has-[:checked]:border-rose-400 has-[:checked]:bg-rose-50' },
  { value: 'warm', label: 'Warm', cls: 'has-[:checked]:border-orange-400 has-[:checked]:bg-orange-50' },
  { value: 'cold', label: 'Cold', cls: 'has-[:checked]:border-sky-400 has-[:checked]:bg-sky-50' },
];

export function LeadForm({ contactId, tag, note }: { contactId: string; tag?: string; note: string }) {
  const [state, action, pending] = useActionState<SaveLeadState, FormData>(saveLead, { ok: true, message: '' });
  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="contactId" value={contactId} />
      <div>
        <h2 className="font-semibold">Lead tag &amp; note</h2>
        <p className="text-sm text-slate-500">Saved in a cookie in your browser (pd_leads) — survives reloads, private to you.</p>
      </div>
      <fieldset className="flex gap-2">
        <legend className="label">Temperature</legend>
        {OPTIONS.map((o) => (
          <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-1.5 text-sm font-medium ${o.cls}`}>
            <input type="radio" name="tag" value={o.value} defaultChecked={tag === o.value} className="accent-indigo-600" />
            {o.label}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="lead-note" className="label">Note</label>
        <textarea id="lead-note" name="note" rows={3} maxLength={280} defaultValue={note} className="input"
          placeholder="e.g. Has two buyers relocating for the Toyota HQ, wants Plano-adjacent 4-beds" />
      </div>
      <div className="flex items-center gap-3">
        <button className="btn" disabled={pending}>{pending ? 'Saving…' : 'Save lead'}</button>
        {state.message && <span className={`text-sm ${state.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{state.message}</span>}
      </div>
    </form>
  );
}
