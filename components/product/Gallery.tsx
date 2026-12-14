'use client';
import clsx from 'clsx';
import { useState } from 'react';
import { PhotoSlot } from '@/components/ui/bits';

const views = ['Front', 'Side', 'Terminals', 'Label', 'Dimensions'];

/** Main image + 4 thumbnails. Slots are placeholders until manufacturer images are supplied. */
export function Gallery({ title, images }: { title: string; images: string[] }) {
  const [active, setActive] = useState(0);
  const slots = views.map((v, i) => images[i] ?? v);
  return (
    <div>
      <div className="card aspect-square p-4">
        {images[active] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[active]}
            alt={`${title}: ${views[active]}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <PhotoSlot label={`${views[active]} view · photo pending`} className="h-full w-full" />
        )}
      </div>
      {images.length !== 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label="Product images">
          {slots.slice(1).map((_, i) => {
            const idx = i + 1;
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => setActive(active === idx ? 0 : idx)}
                  aria-pressed={active === idx}
                  aria-label={`Show ${views[idx]} view`}
                  className={clsx(
                    'card block aspect-square w-full p-1.5 transition duration-fast',
                    active === idx ? 'border-ink ring-2 ring-ink' : 'hover:border-ink',
                  )}
                >
                  <PhotoSlot label={views[idx]} className="h-full w-full !text-[9px]" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
