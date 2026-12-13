import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** Apple touch icon: the mark on an ink rounded square. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: 180,
        height: 180,
        background: '#0B1220',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg viewBox="0 0 64 64" width="128" height="128">
        <rect x="8" y="8" width="10" height="48" rx="1.5" fill="#fff" />
        <rect x="46" y="8" width="10" height="48" rx="1.5" fill="#fff" />
        <polygon points="18,8 30,8 35,27 42,27 46,56 34,56 29,37 22,37" fill="#FFB020" />
      </svg>
    </div>,
    size,
  );
}
