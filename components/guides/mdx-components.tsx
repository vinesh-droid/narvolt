import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { Callout } from './Callout';
import { GuideTable } from './GuideTable';

/** How MDX guide content is styled. */
export const guideComponents: MDXComponents = {
  h2: (p) => <h2 className="mt-10 scroll-mt-24 text-2xl tracking-[-0.5px]" {...p} />,
  h3: (p) => <h3 className="mt-6 text-lg tracking-[-0.3px]" {...p} />,
  p: (p) => <p className="mt-4 text-[17px] leading-relaxed" {...p} />,
  ul: (p) => <ul className="mt-4 list-disc space-y-1.5 pl-6 text-[17px] leading-relaxed" {...p} />,
  ol: (p) => (
    <ol className="mt-4 list-decimal space-y-1.5 pl-6 text-[17px] leading-relaxed" {...p} />
  ),
  strong: (p) => <strong className="font-semibold" {...p} />,
  a: ({ href = '', ...p }) => <Link href={href} className="link" {...p} />,
  code: (p) => <code className="font-mono text-[0.9em]" {...p} />,
  Callout,
  GuideTable,
};
