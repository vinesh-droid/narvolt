import type { Metadata } from 'next';
import Link from 'next/link';
import { guides } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Selection guides',
  description: 'Short, practical guides to choosing breakers, contactors and power supplies.',
};

export default function GuidesPage() {
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Selection guides</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">
        Pick the right part first time
      </h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {guides.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="card card-lift group p-6">
            <p className="eyebrow">{g.readMinutes} min read</p>
            <h2 className="mt-2 text-xl leading-snug tracking-[-0.5px] group-hover:text-eyebrow">
              {g.title}
            </h2>
            <p className="mt-2 text-[15px] text-steel">{g.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
