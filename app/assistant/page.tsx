import { Assistant } from '@/components/Assistant';

export default function AssistantPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Assistant</h1>
        <p className="text-sm text-slate-500">
          Ask about inventory in plain English. The agent calls typed tools — <code>searchListings</code>, <code>getContact</code>, <code>getCompany</code> — over the
          seeded data (Zod-validated arguments, max 4 tool steps), and shows every call it made.
        </p>
      </div>
      <Assistant />
    </div>
  );
}
