'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Building2, CreditCard, FileText, Store, Truck } from 'lucide-react';
import { useCart } from '@/store/cart';
import { useQuote } from '@/store/quote';
import { useHydrated } from '@/lib/use-hydrated';
import { getProductById } from '@/lib/catalog';
import { lineTotal } from '@/lib/pricing';
import { formatAUD, orderTotals } from '@/lib/money';
import { checkoutSchema, states, type CheckoutValues } from '@/lib/checkout';
import { site } from '@/lib/site';
import { CartTable } from './CartTable';
import { Field, inputProps } from '@/components/forms/Field';
import { RadioCard } from '@/components/forms/RadioCard';
import { LinkButton } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/bits';

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="card p-5 sm:p-6">
      <h2 id={`step-${n}`} className="flex items-center gap-3 text-xl tracking-[-0.5px]">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-mono text-sm text-signal"
        >
          {n}
        </span>
        <span>
          <span className="sr-only">Step {n}: </span>
          {title}
        </span>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Checkout() {
  const ready = useHydrated();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const quoteLines = useQuote((s) => s.lines);
  const [placed, setPlaced] = useState<{ number: string; total: number; email: string } | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { delivery: 'site', payment: 'account', state: 'NSW' },
  });
  const delivery = watch('delivery');
  const payment = watch('payment');

  const subtotal = lines.reduce((sum, l) => {
    const p = getProductById(l.productId);
    return p ? sum + lineTotal(p, l.qty) : sum;
  }, 0);
  // Delivery is quoted at dispatch until freight rates are set up, so it is not added here.
  const totals = orderTotals(subtotal, 0);

  if (!ready) {
    return (
      <div className="mt-6 space-y-3" aria-busy="true">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  if (placed) {
    return (
      <div className="card mx-auto mt-8 max-w-[640px] p-8 text-center" role="status">
        <p className="eyebrow">Order received</p>
        <h2 className="mt-2 text-3xl tracking-[-1px]">Thanks. Order {placed.number} is in.</h2>
        <p className="mt-3 text-steel">
          Total {formatAUD(placed.total)} inc GST. A confirmation will be sent to {placed.email}.
          This is a demo store, so no order has actually been sent.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <LinkButton href="/account">View orders</LinkButton>
          <LinkButton href="/" variant="outline">
            Keep shopping
          </LinkButton>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="card mt-6 p-10 text-center">
        <p className="text-lg font-semibold">Your cart is empty.</p>
        <p className="mt-1 text-steel">Search by part number or paste a list into quick order.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <LinkButton href="/search">Search parts</LinkButton>
          <LinkButton href="/quick-order" variant="outline">
            Quick order
          </LinkButton>
        </div>
        {quoteLines.length > 0 && (
          <p className="mt-6 text-sm text-steel">
            You have {quoteLines.length} {quoteLines.length === 1 ? 'line' : 'lines'} in your quote
            list.{' '}
            <a href="/contact?topic=quote" className="link">
              Request the quote
            </a>
          </p>
        )}
      </div>
    );
  }

  const onSubmit = async (values: CheckoutValues) => {
    await new Promise((r) => setTimeout(r, 400)); // stands in for the order API call
    const number = `NV${Date.now().toString().slice(-7)}`;
    setPlaced({ number, total: totals.total, email: values.email });
    clear();
    window.scrollTo({ top: 0 });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]"
    >
      <div className="space-y-6">
        <section aria-label="Cart">
          <CartTable />
          {quoteLines.length > 0 && (
            <p className="mt-3 flex items-center gap-2 text-sm text-steel">
              <FileText size={16} aria-hidden="true" />
              {quoteLines.length} {quoteLines.length === 1 ? 'line' : 'lines'} in your quote list.{' '}
              <a href="/contact?topic=quote" className="link">
                Request the quote
              </a>
            </p>
          )}
        </section>

        <Step n={1} title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="company" label="Company" error={errors.company}>
              <input
                {...inputProps('company', errors.company)}
                {...register('company')}
                autoComplete="organization"
              />
            </Field>
            <Field id="name" label="Contact name" error={errors.name}>
              <input
                {...inputProps('name', errors.name)}
                {...register('name')}
                autoComplete="name"
              />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input
                {...inputProps('email', errors.email)}
                {...register('email')}
                type="email"
                autoComplete="email"
              />
            </Field>
            <Field id="phone" label="Phone" error={errors.phone}>
              <input
                {...inputProps('phone', errors.phone)}
                {...register('phone')}
                type="tel"
                autoComplete="tel"
              />
            </Field>
            <Field id="po" label="PO number" error={errors.po}>
              <input {...inputProps('po', errors.po, 'font-mono')} {...register('po')} />
            </Field>
            <Field id="jobRef" label="Job reference" optional error={errors.jobRef}>
              <input {...inputProps('jobRef', errors.jobRef)} {...register('jobRef')} />
            </Field>
          </div>
        </Step>

        <Step n={2} title="Delivery or pickup">
          <fieldset>
            <legend className="sr-only">Delivery method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <RadioCard
                value="site"
                checked={delivery === 'site'}
                register={register('delivery')}
                icon={<Truck size={18} aria-hidden="true" />}
                title="Deliver to site"
                text="Dispatched from our warehouse. Freight quoted on dispatch."
              />
              <RadioCard
                value="pickup"
                checked={delivery === 'pickup'}
                register={register('delivery')}
                icon={<Store size={18} aria-hidden="true" />}
                title="Pick up from our warehouse"
                text={`${site.address.join(', ')}. Order by ${site.cutOff} for same-day pickup. Free.`}
              />
            </div>
          </fieldset>
          {delivery === 'site' && (
            <div className="mt-5 grid gap-4 sm:grid-cols-6">
              <Field
                id="street"
                label="Street address"
                error={errors.street}
                className="sm:col-span-6"
              >
                <input
                  {...inputProps('street', errors.street)}
                  {...register('street')}
                  autoComplete="street-address"
                />
              </Field>
              <Field id="suburb" label="Suburb" error={errors.suburb} className="sm:col-span-3">
                <input
                  {...inputProps('suburb', errors.suburb)}
                  {...register('suburb')}
                  autoComplete="address-level2"
                />
              </Field>
              <Field id="state" label="State" error={errors.state} className="sm:col-span-1">
                <select {...inputProps('state', errors.state)} {...register('state')}>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field
                id="postcode"
                label="Postcode"
                error={errors.postcode}
                className="sm:col-span-2"
              >
                <input
                  {...inputProps('postcode', errors.postcode)}
                  {...register('postcode')}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={4}
                />
              </Field>
              <Field
                id="instructions"
                label="Delivery instructions"
                optional
                className="sm:col-span-6"
              >
                <input
                  {...inputProps('instructions')}
                  {...register('instructions')}
                  placeholder="Gate code, site contact, crane times…"
                />
              </Field>
            </div>
          )}
        </Step>

        <Step n={3} title="Payment">
          <fieldset>
            <legend className="sr-only">Payment method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <RadioCard
                value="account"
                checked={payment === 'account'}
                register={register('payment')}
                icon={<Building2 size={18} aria-hidden="true" />}
                title="Charge to account"
                text="Trade account on 30-day terms. Invoice emailed on dispatch."
              />
              <RadioCard
                value="card"
                checked={payment === 'card'}
                register={register('payment')}
                icon={<CreditCard size={18} aria-hidden="true" />}
                title="Credit card"
                text="Visa, Mastercard or Amex."
              />
            </div>
          </fieldset>
          {payment === 'card' && (
            <div className="mt-4 rounded-ctl border border-dashed border-line bg-paper p-4 text-sm text-steel">
              Card payment field goes here (Stripe). It isn&apos;t connected yet, so card orders are
              recorded and we call you to take payment.
            </div>
          )}
        </Step>
      </div>

      <aside className="lg:sticky lg:top-[88px] lg:self-start" aria-labelledby="summary-heading">
        <div className="rounded-panel bg-ink p-6 text-white">
          <h2 id="summary-heading" className="text-xl tracking-[-0.5px]">
            Order summary
          </h2>
          <dl className="mt-5 space-y-3 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-on-dark">
                Subtotal ({lines.length} {lines.length === 1 ? 'line' : 'lines'})
              </dt>
              <dd className="price">{formatAUD(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-on-dark">Delivery</dt>
              <dd>{delivery === 'pickup' ? 'Free pickup' : 'Quoted on dispatch'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-on-dark">GST 10%</dt>
              <dd className="price">{formatAUD(totals.gst)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3 text-lg font-semibold">
              <dt>Total inc GST</dt>
              <dd className="price" aria-live="polite">
                {formatAUD(totals.total)}
              </dd>
            </div>
          </dl>
          {Object.keys(errors).length > 0 && (
            <p className="mt-4 rounded-ctl bg-err-bg p-3 text-sm font-medium text-err" role="alert">
              Check the highlighted fields.
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-ctl bg-signal px-6 text-base font-semibold text-ink transition duration-fast hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            {isSubmitting ? 'Placing order…' : 'Place order'}
          </button>
          <p className="mt-3 text-xs text-on-dark">
            Prices ex GST unless shown. By ordering you accept our terms of trade.
          </p>
        </div>
      </aside>
    </form>
  );
}
