'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Field, inputProps } from './Field';
import { Button } from '@/components/ui/Button';
import { useQuote } from '@/store/quote';
import { useHydrated } from '@/lib/use-hydrated';
import { getProductById } from '@/lib/catalog';

const topics = {
  general: 'General question',
  quote: 'Request a quote',
  volume: 'Volume or project pricing',
  technical: 'Technical help choosing a part',
  delivery: 'Delivery or order status',
  returns: 'Returns',
} as const;

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  company: z.string().trim().optional(),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().optional(),
  topic: z.enum(Object.keys(topics) as [keyof typeof topics, ...(keyof typeof topics)[]]),
  message: z.string().trim().min(10, 'Tell us a bit more (at least 10 characters)'),
});
type Values = z.infer<typeof schema>;

export function ContactForm({ topic }: { topic?: string }) {
  const ready = useHydrated();
  const quoteLines = useQuote((s) => s.lines);
  const clearQuote = useQuote((s) => s.clear);
  const [sent, setSent] = useState(false);
  const initial = (topic && topic in topics ? topic : 'general') as keyof typeof topics;
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { topic: initial } });
  const current = watch('topic');

  if (sent) {
    return (
      <div className="card p-8" role="status">
        <h2 className="text-2xl tracking-[-0.5px]">Thanks, we&apos;ve got it.</h2>
        <p className="mt-2 text-steel">
          We reply within [HOURS] on business days. This is a demo form, so nothing has been sent
          yet.
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-8"
      onSubmit={handleSubmit(async () => {
        await new Promise((r) => setTimeout(r, 400));
        if (current === 'quote') clearQuote();
        setSent(true);
      })}
    >
      <Field id="c-name" label="Name" error={errors.name}>
        <input {...inputProps('c-name', errors.name)} {...register('name')} autoComplete="name" />
      </Field>
      <Field id="c-company" label="Company" optional>
        <input {...inputProps('c-company')} {...register('company')} autoComplete="organization" />
      </Field>
      <Field id="c-email" label="Email" error={errors.email}>
        <input
          {...inputProps('c-email', errors.email)}
          {...register('email')}
          type="email"
          autoComplete="email"
        />
      </Field>
      <Field id="c-phone" label="Phone" optional>
        <input {...inputProps('c-phone')} {...register('phone')} type="tel" autoComplete="tel" />
      </Field>
      <Field id="c-topic" label="What's it about?" className="sm:col-span-2">
        <select {...inputProps('c-topic')} {...register('topic')}>
          {Object.entries(topics).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Field>
      {ready && current === 'quote' && quoteLines.length > 0 && (
        <div className="rounded-ctl bg-paper p-4 text-sm sm:col-span-2">
          <p className="font-semibold">
            Your quote list ({quoteLines.length} {quoteLines.length === 1 ? 'line' : 'lines'}) will
            be sent with this message:
          </p>
          <ul className="mt-2 space-y-0.5 font-mono text-[13px]">
            {quoteLines.map((l, i) => (
              <li key={i}>
                {(l.productId ? getProductById(l.productId)?.mfrPartNo : l.partText) ?? l.partText}{' '}
                × {l.qty}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Field id="c-message" label="Message" error={errors.message} className="sm:col-span-2">
        <textarea
          {...inputProps('c-message', errors.message)}
          {...register('message')}
          rows={6}
          className={`${inputProps('c-message', errors.message).className} py-2`}
          placeholder="Part numbers, quantities, job details…"
        />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send message'}
        </Button>
      </div>
    </form>
  );
}
