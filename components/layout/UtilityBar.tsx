import Link from 'next/link';
import { BadgeCheck, Clock, Truck } from 'lucide-react';
import { site } from '@/lib/site';

/** Thin strip above the header: promises on the left, phone and account links on the right. */
export function UtilityBar() {
  return (
    <div className="border-b border-line bg-white text-[13px] text-steel">
      <div className="container-nv flex min-h-[36px] items-center justify-between gap-4">
        <ul className="flex min-w-0 items-center gap-5">
          <li className="flex items-center gap-1.5 truncate">
            <Truck size={15} aria-hidden="true" className="shrink-0 text-brand" />
            Fast dispatch Australia-wide
          </li>
          <li className="hidden items-center gap-1.5 md:flex">
            <Clock size={15} aria-hidden="true" className="text-brand" />
            Order by {site.cutOff} for same-day dispatch
          </li>
          <li className="hidden items-center gap-1.5 lg:flex">
            <BadgeCheck size={15} aria-hidden="true" className="text-brand" />
            Genuine stock from the brands you trust
          </li>
        </ul>
        <ul className="flex shrink-0 items-center gap-4">
          <li className="hidden sm:block">
            <Link href="/contact" className="hover:text-brand hover:underline">
              Help & contact
            </Link>
          </li>
          <li className="hidden sm:block">
            <Link href="/trade-account" className="hover:text-brand hover:underline">
              Open a trade account
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
