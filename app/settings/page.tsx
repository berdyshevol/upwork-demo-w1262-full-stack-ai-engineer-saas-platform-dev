'use client';
import { useEffect, useState } from 'react';
import { PROVIDERS, clearByok, loadByok, saveByok, type Provider } from '@/lib/byok';

type Real = Exclude<Provider, 'mock'>;

export default function SettingsPage() {
  const [provider, setProvider] = useState<Real>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const b = loadByok();
    if (b && b.provider !== 'mock') { setProvider(b.provider); setApiKey(b.apiKey); setModel(b.model); }
  }, []);

  const meta = PROVIDERS.find((p) => p.id === provider)!;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI settings — bring your own key</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your key is stored only in this browser&apos;s localStorage and sent straight from your browser to the provider — never to the PropDesk server.
          Without a key, AI features run on the author&apos;s shared key, which is queued and slow (seconds to minutes). Your own key is instant.
        </p>
      </div>
      <form className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); saveByok({ provider, apiKey: apiKey.trim(), model }); setStatus('Saved'); }}>
        <div>
          <label htmlFor="s-provider" className="label">Provider</label>
          <select id="s-provider" className="input" value={provider}
            onChange={(e) => { const p = e.target.value as Real; setProvider(p); setModel(PROVIDERS.find((x) => x.id === p)!.models[0]); setStatus(''); }}>
            {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="s-key" className="label">{meta.label} API key</label>
          <input id="s-key" type="password" autoComplete="off" className="input" value={apiKey} onChange={(e) => { setApiKey(e.target.value); setStatus(''); }} placeholder="Paste your key" />
        </div>
        <div>
          <label htmlFor="s-model" className="label">Model</label>
          <select id="s-model" className="input" value={model} onChange={(e) => setModel(e.target.value)}>
            {meta.models.map((m, i) => <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn" disabled={!apiKey.trim()}>Save</button>
          <button type="button" className="btn-ghost" onClick={() => { clearByok(); setApiKey(''); setStatus('Cleared'); }}>Clear</button>
          {status && <span className="text-sm text-emerald-700">{status}</span>}
        </div>
      </form>
    </div>
  );
}
