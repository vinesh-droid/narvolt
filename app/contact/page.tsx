import type { Metadata } from 'next';
import { ContactForm } from '@/components/forms/ContactForm';
import { PhotoSlot } from '@/components/ui/bits';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact, delivery & returns',
  description:
    'Talk to a person about parts, quotes, delivery and returns. Warehouse pickup or fast dispatch.',
};

type Props = { searchParams: Promise<{ topic?: string }> };

const delivery = [
  {
    title: 'Dispatch',
    text: `Orders for in-stock parts placed by ${site.cutOff} leave the same business day.`,
  },
  {
    title: 'Delivery to site',
    text: 'Freight is quoted on dispatch. Add site contact and access notes at checkout.',
  },
  {
    title: 'Warehouse pickup',
    text: `Collect from ${site.address.join(', ')}. We email you when it is ready.`,
  },
  {
    title: 'Supplier stock',
    text: 'Parts we order in show an expected lead time. We confirm the date when the order is placed.',
  },
];

const returns = [
  {
    title: 'Change of mind',
    text: 'Unused stock parts in original packaging can be returned within [DAYS] days. A restocking fee may apply.',
  },
  {
    title: 'Faulty or wrong part',
    text: 'Tell us within [DAYS] days of delivery and we will arrange a replacement or credit.',
  },
  {
    title: 'Not returnable',
    text: 'Special-order, cut-to-length and configured items cannot be returned unless faulty.',
  },
];

export default async function ContactPage({ searchParams }: Props) {
  const { topic } = await searchParams;
  return (
    <div className="container-nv pb-24 pt-8">
      <p className="eyebrow">Contact</p>
      <h1 className="mt-2 text-[36px] tracking-[-1px] sm:text-[44px]">Talk to a person</h1>
      <p className="mt-2 max-w-[640px] text-lg text-steel">
        Questions about a part, a quote or an order. We reply within [HOURS] on business days.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ContactForm topic={topic} />
        <aside className="rounded-panel bg-ink p-6 text-white">
          <h2 className="text-xl tracking-[-0.5px]">{site.fullName}</h2>
          <address className="mt-3 not-italic leading-7 text-on-dark">
            {site.address.join(', ')}
            <br />
            Phone <span className="text-white">{site.phone}</span>
            <br />
            Email <span className="text-white">{site.email}</span>
            <br />
            Hours {site.hours}
            <br />
            ABN {site.abn}
          </address>
          <PhotoSlot
            label="Map"
            className="mt-5 aspect-[4/3] w-full border-white/20 !bg-none !bg-[#111a2b] !text-on-dark"
          />
        </aside>
      </div>

      <section id="delivery" className="mt-16 scroll-mt-24" aria-labelledby="delivery-h">
        <h2 id="delivery-h" className="text-[28px] tracking-[-0.8px]">
          Delivery & pickup
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {delivery.map((c) => (
            <div key={c.title} className="card p-5">
              <h3 className="text-lg tracking-[-0.3px]">{c.title}</h3>
              <p className="mt-1 text-[15px] text-steel">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="returns" className="mt-14 scroll-mt-24" aria-labelledby="returns-h">
        <h2 id="returns-h" className="text-[28px] tracking-[-0.8px]">
          Returns
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {returns.map((c) => (
            <div key={c.title} className="card p-5">
              <h3 className="text-lg tracking-[-0.3px]">{c.title}</h3>
              <p className="mt-1 text-[15px] text-steel">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="mt-14 max-w-[760px] scroll-mt-24" aria-labelledby="about-h">
        <h2 id="about-h" className="text-[28px] tracking-[-0.8px]">
          About Narvolt Electrical
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed">
          Narvolt Electrical supplies genuine electrical and automation parts to panel builders,
          maintenance teams, electrical contractors and machine builders. We list parts by
          manufacturer part number with live stock and clear trade pricing, so you can find the
          exact part, see whether it is on the shelf, and get it moving.
        </p>
      </section>
    </div>
  );
}
