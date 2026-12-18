import type { Metadata } from 'next';
import './globals.css';
import { Nav } from '@/components/Nav';

export const metadata: Metadata = {
  title: 'PropDesk AI — listings, contacts and an AI agent',
  description: 'Real-estate listings + contacts CRM with a tool-calling AI agent. Next.js + TypeScript demo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
          PropDesk AI demo · seeded Texas data, no real MLS feed · lead tags live in a cookie in your browser and reset if you clear it.
        </footer>
      </body>
    </html>
  );
}
