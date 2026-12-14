'use client';
import clsx from 'clsx';
import { useState } from 'react';
import { PhotoSlot } from '@/components/ui/bits';

/** Main image with thumbnails when there is more than one photo. Photos are URLs in product.images. */
export function Gallery({ title, images }: { title: string; images: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="card aspect-square bg-white p-4">
        {images[active] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[active]} alt={title} className="h-full w-full object-contain" />
        ) : (
          <PhotoSlot label="Photo coming soon" className="h-full w-full" />
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3" aria-label="Product images">
          {images.map((src, idx) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(idx)}
                aria-pressed={active === idx}
                aria-label={`Show image ${idx + 1}`}
                className={clsx(
                  'card block aspect-square w-full bg-white p-1.5 transition duration-fast',
                  active === idx ? 'border-brand ring-2 ring-brand' : 'hover:border-brand',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
