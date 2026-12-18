'use client';
// The visitor's own key. It lives ONLY in this browser's localStorage and is
// sent ONLY to the chosen provider, straight from the browser.

export type Provider = 'anthropic' | 'openai' | 'google' | 'mock';
export interface Byok { provider: Provider; apiKey: string; model: string }

export const PROVIDERS: { id: Exclude<Provider, 'mock'>; label: string; models: string[] }[] = [
  { id: 'anthropic', label: 'Anthropic', models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'] },
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  { id: 'google', label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
];

export const BYOK_KEY = 'byok';
export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';
export const SHARED_HINT = "Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.";

export function loadByok(): Byok | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Byok>;
    if (!v.provider || !v.apiKey || !v.model) return null;
    return v as Byok;
  } catch {
    return null;
  }
}

export function saveByok(v: Byok) { window.localStorage.setItem(BYOK_KEY, JSON.stringify(v)); window.dispatchEvent(new Event('byok-change')); }
export function clearByok() { window.localStorage.removeItem(BYOK_KEY); window.dispatchEvent(new Event('byok-change')); }
