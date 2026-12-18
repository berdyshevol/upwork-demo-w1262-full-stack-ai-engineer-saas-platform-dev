import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatPrice, getCompanyById, getContactById, getListing, listings } from '@/lib/data';
import { DescriptionGenerator } from '@/components/DescriptionGenerator';

export function generateStaticParams() {
  return listings.map((l) => ({ id: l.id }));
}

export default async function ListingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = getListing(id);
  if (!l) notFound();
  const agent = getContactById(l.contactId)!;
  const co = getCompanyById(agent.companyId)!;
  const facts = [
    ['Price', formatPrice(l.price)], ['Bedrooms', l.beds], ['Bathrooms', l.baths],
    ['Square feet', l.sqft.toLocaleString('en-US')], ['Price / sqft', formatPrice(Math.round(l.price / l.sqft))], ['Status', l.status],
  ];
  return (
    <div className="space-y-6">
      <Link href="/listings" className="text-sm text-indigo-700 hover:underline">← All listings</Link>
      <div>
        <p data-testid="listing-id-heading" className="font-mono text-sm text-slate-500">{l.id}</p>
        <h1 className="text-3xl font-bold">{l.address}, {l.city}, TX</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <dl className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={String(k)}><dt className="label">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>
            ))}
          </dl>
          <DescriptionGenerator listingId={l.id} />
        </div>
        <aside className="space-y-4">
          <div data-testid="listing-agent" className="card p-5">
            <p className="label">Listing agent</p>
            <Link href={`/contacts/${agent.id}`} className="text-lg font-semibold text-indigo-700 hover:underline">{agent.name}</Link>
            <p className="text-sm text-slate-600">{agent.role}</p>
            <p className="mt-2 text-sm">{agent.email}</p>
            <p className="text-sm">{agent.phone}</p>
          </div>
          <div data-testid="listing-brokerage" className="card p-5">
            <p className="label">Brokerage</p>
            <Link href={`/contacts#${co.id}`} className="text-lg font-semibold hover:text-indigo-700">{co.name}</Link>
            <p className="text-sm text-slate-600">{co.city}, TX</p>
            <p className="text-sm text-slate-500">{co.website.replace('https://', '')}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
