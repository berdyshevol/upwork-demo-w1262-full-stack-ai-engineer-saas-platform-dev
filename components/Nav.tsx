'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { loadByok } from '@/lib/byok';

const LINKS = [
  { href: '/listings', label: 'Listings' },
  { href: '/contacts', label: 'Contacts & Companies' },
  { href: '/assistant', label: 'AI Assistant' },
  { href: '/settings', label: 'Settings' },
];

export function Nav() {
  const path = usePathname();
  const [keyLabel, setKeyLabel] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => { const b = loadByok(); setKeyLabel(b ? `${b.provider} · ${b.model}` : null); };
    sync();
    window.addEventListener('byok-change', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('byok-change', sync); window.removeEventListener('storage', sync); };
  }, []);
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-3">
        <Link href="/listings" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-sm text-white">PD</span>
          PropDesk AI
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className={`rounded-md px-3 py-1.5 ${path.startsWith(l.href) ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/settings" className="ml-auto text-xs text-slate-500 hover:text-indigo-700">
          {keyLabel ? <>AI: your key ({keyLabel})</> : <>AI: no key — shared/demo mode</>}
        </Link>
      </div>
    </header>
  );
}
