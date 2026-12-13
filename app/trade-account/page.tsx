import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { TradeApplicationForm } from '@/components/forms/TradeApplicationForm';
import { SignInCard } from '@/components/forms/SignInCard';

export const metadata: Metadata = {
  title: 'Trade account',
  description:
    'Apply for a Narvolt Electrical trade account: 30-day terms, account pricing, job lists and multi-user ordering.',
};

const benefits = [
  '30-day account terms',
  'Account pricing and volume breaks',
  'Saved job lists and one-click reorders',
  'Multiple users with spend limits',
  'Approved-brand controls for your buyers',
  'Invoices and statements online',
];

export default function TradeAccountPage() {
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Trade account</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">Open a trade account</h1>
      <p className="mt-2 max-w-[640px] text-lg text-steel">
        Takes about five minutes. Have your ABN and accounts payable email ready.
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <TradeApplicationForm />
        <aside className="space-y-6">
          <div className="rounded-panel bg-ink p-6 text-white">
            <h2 className="text-xl tracking-[-0.5px]">What you get</h2>
            <ul className="mt-4 space-y-3">
              {benefits.map((b) => (
                <li key={b} className="flex gap-3 text-on-dark">
                  <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-signal" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <SignInCard />
        </aside>
      </div>
    </div>
  );
}
