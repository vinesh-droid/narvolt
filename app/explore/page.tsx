import type { Metadata } from 'next';
import { Explorer } from '@/components/explorer/Explorer';

export const metadata: Metadata = {
  title: 'Explore a panel',
  description:
    'Explode a switchboard, motor control panel or automation panel and shop every part inside it.',
};

export default function ExplorePage() {
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Panel explorer</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">
        See inside a panel. Shop every part.
      </h1>
      <p className="mt-2 max-w-[680px] text-lg text-steel">
        Pick a panel, explode it, and select any component to see what it does and where to find it.
        Use the arrow keys to step through parts and Enter to shop.
      </p>
      <div className="mt-8">
        <Explorer />
      </div>
    </div>
  );
}
