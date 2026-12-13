import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { LinkButton } from '@/components/ui/Button';
import { categoryHref } from '@/lib/catalog';
import { getGuide, guides } from '@/lib/guides';
import { site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  return guide ? { title: guide.title, description: guide.summary } : {};
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const { default: Content } = await import(`@/content/guides/${slug}.mdx`);

  return (
    <div className="container-nv pb-24 pt-6">
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Selection guides', href: '/guides' },
          { name: guide.title, href: `/guides/${slug}` },
        ]}
      />
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,720px)_320px] lg:justify-between">
        <article>
          <p className="eyebrow">Selection guide · {guide.readMinutes} min read</p>
          <h1 className="mt-2 text-[34px] leading-tight tracking-[-1px] sm:text-[42px]">
            {guide.title}
          </h1>
          <p className="mt-3 text-lg text-steel">{guide.summary}</p>
          <Content />
        </article>
        <aside className="space-y-4 lg:sticky lg:top-[88px] lg:self-start">
          <div className="card p-5">
            <h2 className="text-lg tracking-[-0.3px]">Shop what you need</h2>
            <ul className="mt-3 space-y-1">
              {guide.shop.map((s) => (
                <li key={s.categorySlug}>
                  <a
                    href={categoryHref(s.categorySlug)}
                    className="flex min-h-tap items-center justify-between rounded-ctl px-2 font-semibold hover:bg-row-hover hover:text-eyebrow"
                  >
                    {s.label} <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-panel bg-ink p-5 text-white">
            <h2 className="text-lg tracking-[-0.3px]">Ask an expert</h2>
            <p className="mt-1 text-sm text-on-dark">
              Not sure which part fits? Send us the details and we&apos;ll help you choose.
            </p>
            <p className="mt-3 font-semibold">{site.phone}</p>
            <LinkButton href="/contact" className="mt-3 w-full">
              Contact us
            </LinkButton>
          </div>
        </aside>
      </div>
    </div>
  );
}
