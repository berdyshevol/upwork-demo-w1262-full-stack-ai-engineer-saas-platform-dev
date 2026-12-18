'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { CITIES } from '@/lib/data';

const PRICES = [300000, 400000, 500000, 750000, 1000000];
const BEDS = [1, 2, 3, 4, 5];
const KEYS = ['city', 'minBeds', 'maxPrice'] as const;
type Filters = Record<(typeof KEYS)[number], string>;

const fromParams = (p: URLSearchParams): Filters =>
  ({ city: p.get('city') ?? '', minBeds: p.get('minBeds') ?? '', maxPrice: p.get('maxPrice') ?? '' });

export function ListingFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => fromParams(params));
  // The latest filters the visitor chose. useSearchParams lags behind while a
  // navigation is in flight, so building the next URL from it would drop a
  // filter changed a moment earlier.
  const latest = useRef(filters);
  const [pending, startTransition] = useTransition();

  // Follow the URL (back/forward, "Clear filters") once no push of ours is in flight.
  useEffect(() => {
    if (pending) return;
    const f = fromParams(params);
    latest.current = f;
    setFilters(f);
  }, [params, pending]);

  function set(key: keyof Filters, value: string) {
    const next = { ...latest.current, [key]: value };
    latest.current = next;
    setFilters(next);
    const qs = new URLSearchParams();
    for (const k of KEYS) if (next[k]) qs.set(k, next[k]);
    const s = qs.toString();
    startTransition(() => router.push(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  }

  return (
    <div className="card grid gap-4 p-4 sm:grid-cols-3" aria-busy={pending}>
      <div>
        <label htmlFor="f-city" className="label">City</label>
        <select id="f-city" className="input" value={filters.city} onChange={(e) => set('city', e.target.value)}>
          <option value="">All cities</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-beds" className="label">Min beds</label>
        <select id="f-beds" className="input" value={filters.minBeds} onChange={(e) => set('minBeds', e.target.value)}>
          <option value="">Any</option>
          {BEDS.map((b) => <option key={b} value={b}>{b}+</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-price" className="label">Max price</label>
        <select id="f-price" className="input" value={filters.maxPrice} onChange={(e) => set('maxPrice', e.target.value)}>
          <option value="">No max</option>
          {PRICES.map((p) => <option key={p} value={p}>${p.toLocaleString('en-US')}</option>)}
        </select>
      </div>
    </div>
  );
}
