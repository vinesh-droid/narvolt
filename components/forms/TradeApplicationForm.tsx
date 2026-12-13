'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Field, inputProps } from './Field';
import { Button } from '@/components/ui/Button';
import { formatAbn, isValidAbn } from '@/lib/abn';
import { states } from '@/lib/checkout';

const schema = z.object({
  business: z.string().trim().min(2, 'Enter the registered business name'),
  trading: z.string().trim().optional(),
  abn: z.string().trim().refine(isValidAbn, 'Enter a valid 11-digit ABN'),
  type: z.string().min(1, 'Choose a business type'),
  contact: z.string().trim().min(2, 'Enter a contact name'),
  role: z.string().trim().optional(),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(8, 'Enter a phone number'),
  apEmail: z.string().trim().email('Enter the accounts payable email'),
  street: z.string().trim().min(3, 'Enter the delivery street address'),
  suburb: z.string().trim().min(2, 'Enter the suburb'),
  state: z.string().min(2),
  postcode: z.string().regex(/^\d{4}$/, 'Enter a 4-digit postcode'),
  spend: z.string().min(1, 'Choose expected monthly spend'),
  credit: z.string().min(1, 'Choose a credit limit'),
  terms: z.literal(true, { message: 'Accept the terms of trade to continue' }),
  creditCheck: z.literal(true, { message: 'We need your consent to run a credit check' }),
});

type Values = z.infer<typeof schema>;

export function TradeApplicationForm() {
  const [done, setDone] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { state: 'NSW' } });

  if (done) {
    return (
      <div className="card p-8" role="status">
        <p className="eyebrow">Application received</p>
        <h2 className="mt-2 text-2xl tracking-[-0.5px]">Thanks, {done}.</h2>
        <p className="mt-2 text-steel">
          We&apos;ll review your application and reply within [DAYS] business days. This is a demo
          form, so nothing has been sent yet.
        </p>
      </div>
    );
  }

  const onSubmit = async (v: Values) => {
    await new Promise((r) => setTimeout(r, 400)); // stands in for the API call
    setDone(v.business);
  };

  const err = (k: keyof Values) => errors[k] as Parameters<typeof inputProps>[1];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-8 p-5 sm:p-8">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="eyebrow mb-3">Business</legend>
        <Field id="business" label="Registered business name" error={err('business')}>
          <input
            {...inputProps('business', err('business'))}
            {...register('business')}
            autoComplete="organization"
          />
        </Field>
        <Field id="trading" label="Trading name" optional>
          <input {...inputProps('trading')} {...register('trading')} />
        </Field>
        <Field id="abn" label="ABN" error={err('abn')} hint="11 digits, e.g. 51 824 753 556">
          <input
            {...inputProps('abn', err('abn'), 'font-mono')}
            {...register('abn', { onBlur: (e) => (e.target.value = formatAbn(e.target.value)) })}
            inputMode="numeric"
            aria-describedby={err('abn') ? 'abn-error' : 'abn-hint'}
          />
        </Field>
        <Field id="type" label="Business type" error={err('type')}>
          <select {...inputProps('type', err('type'))} {...register('type')} defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            <option>Panel builder / switchboard manufacturer</option>
            <option>Electrical contractor</option>
            <option>OEM / machine builder</option>
            <option>Maintenance / end user</option>
            <option>Other</option>
          </select>
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="eyebrow mb-3">Contact</legend>
        <Field id="contact" label="Contact name" error={err('contact')}>
          <input
            {...inputProps('contact', err('contact'))}
            {...register('contact')}
            autoComplete="name"
          />
        </Field>
        <Field id="role" label="Role" optional>
          <input {...inputProps('role')} {...register('role')} autoComplete="organization-title" />
        </Field>
        <Field id="email" label="Email" error={err('email')}>
          <input
            {...inputProps('email', err('email'))}
            {...register('email')}
            type="email"
            autoComplete="email"
          />
        </Field>
        <Field id="phone" label="Phone" error={err('phone')}>
          <input
            {...inputProps('phone', err('phone'))}
            {...register('phone')}
            type="tel"
            autoComplete="tel"
          />
        </Field>
        <Field
          id="apEmail"
          label="Accounts payable email"
          error={err('apEmail')}
          hint="Where we send invoices and statements"
          className="sm:col-span-2"
        >
          <input {...inputProps('apEmail', err('apEmail'))} {...register('apEmail')} type="email" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-6">
        <legend className="eyebrow mb-3">Delivery address</legend>
        <Field id="street" label="Street address" error={err('street')} className="sm:col-span-6">
          <input
            {...inputProps('street', err('street'))}
            {...register('street')}
            autoComplete="street-address"
          />
        </Field>
        <Field id="suburb" label="Suburb" error={err('suburb')} className="sm:col-span-3">
          <input
            {...inputProps('suburb', err('suburb'))}
            {...register('suburb')}
            autoComplete="address-level2"
          />
        </Field>
        <Field id="state" label="State" className="sm:col-span-1">
          <select {...inputProps('state')} {...register('state')}>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field id="postcode" label="Postcode" error={err('postcode')} className="sm:col-span-2">
          <input
            {...inputProps('postcode', err('postcode'))}
            {...register('postcode')}
            inputMode="numeric"
            maxLength={4}
            autoComplete="postal-code"
          />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="eyebrow mb-3">Account</legend>
        <Field id="spend" label="Expected monthly spend" error={err('spend')}>
          <select {...inputProps('spend', err('spend'))} {...register('spend')} defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            <option>Under $1,000</option>
            <option>$1,000–$5,000</option>
            <option>$5,000–$20,000</option>
            <option>Over $20,000</option>
          </select>
        </Field>
        <Field id="credit" label="Credit limit requested" error={err('credit')}>
          <select {...inputProps('credit', err('credit'))} {...register('credit')} defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            <option>$2,500</option>
            <option>$5,000</option>
            <option>$10,000</option>
            <option>$25,000</option>
            <option>More (we&apos;ll call you)</option>
          </select>
        </Field>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="sr-only">Agreements</legend>
        {(
          [
            ['terms', 'I accept the terms of trade, including 30-day payment terms.'],
            ['creditCheck', 'I authorise a credit check on this business.'],
          ] as const
        ).map(([key, text]) => (
          <div key={key}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                {...register(key)}
                aria-invalid={errors[key] ? true : undefined}
                aria-describedby={errors[key] ? `${key}-error` : undefined}
                className="mt-0.5 h-[18px] w-[18px] accent-[#0B1220]"
              />
              <span className="text-[15px]">{text}</span>
            </label>
            {errors[key] && (
              <p
                id={`${key}-error`}
                role="alert"
                className="ml-8 mt-1 text-sm font-medium text-err"
              >
                {errors[key]?.message}
              </p>
            )}
          </div>
        ))}
      </fieldset>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Apply for a trade account'}
      </Button>
    </form>
  );
}
