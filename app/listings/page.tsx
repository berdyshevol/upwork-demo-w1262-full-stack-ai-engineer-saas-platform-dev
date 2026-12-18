import Link from 'next/link';
import { Suspense } from 'react';
import { CITIES, formatPrice, getCompanyById, getContactById } from '@/lib/data';
import { searchListings } from '@/lib/tools';
import { ListingFilters } from '@/components/ListingFilters';

type SP = Promise<Record<string, string | string[] | undefined>>;

const num = (v: unknown) => {
  const n = Number(typeof v === 'string' ? v : NaN);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export default async function ListingsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const city = typeof sp.city === 'string' && (CITIES as string[]).includes(sp.city) ? sp.city : undefined;
  const results = searchListings({ city: city as never, maxPrice: num(sp.maxPrice), minBeds: num(sp.minBeds) });
  const filtered = Boolean(city || sp.maxPrice || sp.minBeds);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Listings</h1>
          <p className="text-sm text-slate-500">Seeded inventory across Dallas, Austin and Houston. Filters live in the URL — copy it to share this exact view.</p>
        </div>
        <p className="text-sm text-slate-600"><strong data-testid="result-count">{results.length}</strong> of 24 listings</p>
      </div>
      <Suspense><ListingFilters /></Suspense>
      {results.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-medium">No listings match these filters.</p>
          <Link href="/listings" className="mt-3 inline-block text-sm text-indigo-700 underline">Clear filters</Link>
        </div>
      ) : (
        <>
          {filtered && <Link href="/listings" className="text-sm text-indigo-700 underline">Clear filters</Link>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((l) => {
              const agent = getContactById(l.contactId)!;
              const co = getCompanyById(agent.companyId)!;
              return (
                <li key={l.id} data-testid="listing-card" className="card flex flex-col p-4 transition hover:border-indigo-300">
                  <div className="flex items-center justify-between text-xs">
                    <span data-testid="listing-id" className="font-mono text-slate-500">{l.id}</span>
                    <span className={`rounded-full px-2 py-0.5 font-medium ${l.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : l.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{l.status}</span>
                  </div>
                  <Link href={`/listings/${l.id}`} className="mt-2 font-semibold hover:text-indigo-700">{l.address}</Link>
                  <p className="text-sm text-slate-500">{l.city}, TX</p>
                  <p className="mt-3 text-xl font-bold">{formatPrice(l.price)}</p>
                  <p className="text-sm text-slate-600">{l.beds} bd · {l.baths} ba · {l.sqft.toLocaleString('en-US')} sqft</p>
                  <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">{agent.name} · {co.name}</p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
