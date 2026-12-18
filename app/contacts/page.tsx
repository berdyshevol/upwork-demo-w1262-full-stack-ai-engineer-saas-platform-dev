import Link from 'next/link';
import { companies, contacts, listings } from '@/lib/data';
import { readLeads } from '@/lib/leads';
import { LeadPill } from '@/components/LeadPill';

export const dynamic = 'force-dynamic';

export default async function ContactsPage() {
  const leads = await readLeads();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contacts &amp; Companies</h1>
        <p className="text-sm text-slate-500">Six brokerages and their listing agents. Open an agent to tag them as a lead or sync them to your CRM.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {companies.map((co) => (
          <section key={co.id} id={co.id} data-testid={`company-${co.id}`} className="card p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">{co.name}</h2>
              <span className="text-xs text-slate-500">{co.city}, TX</span>
            </div>
            <p className="text-xs text-slate-500">{co.website.replace('https://', '')}</p>
            <ul className="mt-4 divide-y divide-slate-100">
              {contacts.filter((c) => c.companyId === co.id).map((c) => {
                const n = listings.filter((l) => l.contactId === c.id).length;
                return (
                  <li key={c.id} className="flex items-center justify-between py-2">
                    <div>
                      <Link href={`/contacts/${c.id}`} className="font-medium text-indigo-700 hover:underline">{c.name}</Link>
                      <p className="text-xs text-slate-500">{c.role} · {n} listings</p>
                    </div>
                    {leads[c.id] && <LeadPill tag={leads[c.id].tag} />}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
