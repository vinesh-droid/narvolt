import { LinkButton } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="container-nv py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-4xl tracking-[-1px]">We can&apos;t find that page</h1>
      <p className="mt-3 text-steel">Try searching by manufacturer part number instead.</p>
      <LinkButton href="/search" className="mt-6">
        Search parts
      </LinkButton>
    </div>
  );
}
