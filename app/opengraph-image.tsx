import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Narvolt, industrial electrical and automation supply';

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#0B1220',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
      }}
    >
      <svg viewBox="0 0 64 64" width="96" height="96">
        <rect x="8" y="8" width="10" height="48" rx="1.5" fill="#fff" />
        <rect x="46" y="8" width="10" height="48" rx="1.5" fill="#fff" />
        <polygon points="18,8 30,8 35,27 42,27 46,56 34,56 29,37 22,37" fill="#FFB020" />
      </svg>
      <div style={{ fontSize: 88, fontWeight: 700, marginTop: 24 }}>narvolt</div>
      <div style={{ fontSize: 36, color: '#CBD5E1', marginTop: 12 }}>
        Every part for the panel. One search away.
      </div>
    </div>,
    size,
  );
}
