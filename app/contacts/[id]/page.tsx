import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatPrice, getCompanyById, getContactById, listings } from '@/lib/data';
import { readLeads } from '@/lib/leads';
import { LeadForm } from '@/components/LeadForm';
import { CrmSync } from '@/components/CrmSync';
import { LeadPill } from '@/components/LeadPill';

// Reads the visitor's pd_leads cookie on every request.
export const dynamic = 'force-dynamic';

export default async function ContactDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getContactById(id);
  if (!c) notFound();
  const co = getCompanyById(c.companyId)!;
  const lead = (await readLeads())[c.id];
  const own = listings.filter((l) => l.contactId === c.id);

  return (
    <div className="space-y-6">
      <Link href="/contacts" className="text-sm text-indigo-700 hover:underline">← Contacts &amp; Companies</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{c.name}</h1>
        <span data-testid="lead-status" className="text-sm text-slate-500">
          {lead ? <LeadPill tag={lead.tag} /> : 'Not tagged yet'}
        </span>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="card space-y-1 p-5 text-sm">
            <p className="label">Contact</p>
            <p>{c.role} at <Link href={`/contacts#${co.id}`} className="font-medium text-indigo-700 hover:underline">{co.name}</Link></p>
            <p>{c.email}</p>
            <p>{c.phone}</p>
          </div>
          <div data-testid="contact-listings" className="card p-5">
            <p className="label">Listings ({own.length})</p>
            <ul className="mt-2 space-y-2 text-sm">
              {own.map((l) => (
                <li key={l.id}>
                  <Link href={`/listings/${l.id}`} className="text-indigo-700 hover:underline">{l.id} · {l.address}</Link>
                  <span className="text-slate-500"> — {formatPrice(l.price)}, {l.beds} bd</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <LeadForm key={`${lead?.tag}-${lead?.note}`} contactId={c.id} tag={lead?.tag} note={lead?.note ?? ''} />
          <CrmSync contactId={c.id} />
        </div>
      </div>
    </div>
  );
}
