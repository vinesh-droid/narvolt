import { ImageResponse } from 'next/og';
import { brandName, getProductBySlug, allProducts } from '@/lib/catalog';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Narvolt product';

export function generateStaticParams() {
  return allProducts()
    .filter((p) => !p.lineId)
    .map((p) => ({ slug: p.slug }));
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProductBySlug((await params).slug);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#0B1220',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 700 }}
      >
        <svg viewBox="0 0 64 64" width="64" height="64">
          <rect x="8" y="8" width="10" height="48" rx="1.5" fill="#fff" />
          <rect x="46" y="8" width="10" height="48" rx="1.5" fill="#fff" />
          <polygon points="18,8 30,8 35,27 42,27 46,56 34,56 29,37 22,37" fill="#FFB020" />
        </svg>
        narvolt
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ color: '#FFB020', fontSize: 30 }}>
          {product ? brandName(product.brand).toUpperCase() : ''}
        </div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 12 }}>
          {product?.mfrPartNo ?? 'Narvolt'}
        </div>
        <div style={{ fontSize: 32, color: '#CBD5E1', marginTop: 12 }}>{product?.title ?? ''}</div>
      </div>
    </div>,
    size,
  );
}
