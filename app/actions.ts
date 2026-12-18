'use server';
import { revalidatePath } from 'next/cache';
import { getCompanyById, getContactById } from '@/lib/data';
import { NOTE_MAX, TAGS, readLeads, writeLeads, type LeadTag } from '@/lib/leads';

export interface SaveLeadState { ok: boolean; message: string }

export async function saveLead(_prev: SaveLeadState, form: FormData): Promise<SaveLeadState> {
  const contactId = String(form.get('contactId') ?? '');
  const tag = String(form.get('tag') ?? '') as LeadTag;
  const note = String(form.get('note') ?? '').trim().slice(0, NOTE_MAX);
  if (!getContactById(contactId)) return { ok: false, message: 'Unknown contact.' };
  if (!TAGS.includes(tag)) return { ok: false, message: 'Pick Hot, Warm or Cold first.' };
  const leads = await readLeads();
  delete leads[contactId]; // re-insert so it counts as most recent
  await writeLeads({ ...leads, [contactId]: { tag, note } });
  revalidatePath(`/contacts/${contactId}`);
  revalidatePath('/contacts');
  return { ok: true, message: 'Lead saved to this browser.' };
}

/** Builds the HubSpot-style outbound payload. Simulated: no external call is made. */
export async function syncToCrm(contactId: string) {
  const c = getContactById(contactId);
  if (!c) return { ok: false as const, error: 'Unknown contact.' };
  const co = getCompanyById(c.companyId)!;
  const lead = (await readLeads())[contactId];
  const [firstname, ...rest] = c.name.split(' ');
  const payload = {
    endpoint: 'POST https://api.hubapi.com/crm/v3/objects/contacts',
    body: {
      properties: {
        firstname,
        lastname: rest.join(' '),
        email: c.email,
        phone: c.phone,
        company: co.name,
        jobtitle: c.role,
        website: co.website,
        city: co.city,
        state: 'TX',
        hs_lead_status: lead ? lead.tag.toUpperCase() : null,
        propdesk_lead_note: lead?.note || null,
        propdesk_contact_id: c.id,
      },
      associations: [{ to: { id: `company:${co.id}` }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 1 }] }],
    },
  };
  return { ok: true as const, payload, syncedAt: new Date().toISOString(), externalId: `sim-${c.id}-${Date.now().toString(36)}` };
}
