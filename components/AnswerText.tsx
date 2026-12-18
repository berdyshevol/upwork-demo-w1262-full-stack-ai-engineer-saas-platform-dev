import Link from 'next/link';
import { Fragment } from 'react';
import { getListing } from '@/lib/data';

/** Renders an answer, turning every cited listing id (L-101) into a link. */
export function AnswerText({ text }: { text: string }) {
  const parts = text.split(/(\bL-\d{3}\b)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^L-\d{3}$/.test(p) && getListing(p)
          ? <Link key={i} href={`/listings/${p}`} className="font-mono font-semibold text-indigo-700 underline">{p}</Link>
          : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}
