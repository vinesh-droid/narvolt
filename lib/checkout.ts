import { z } from 'zod';

export const checkoutSchema = z
  .object({
    company: z.string().trim().min(2, 'Enter your company name'),
    name: z.string().trim().min(2, 'Enter a contact name'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().min(8, 'Enter a phone number'),
    po: z.string().trim().min(1, 'Enter a PO number (or "TBA")'),
    jobRef: z.string().trim().optional(),
    delivery: z.enum(['site', 'pickup']),
    street: z.string().trim().optional(),
    suburb: z.string().trim().optional(),
    state: z.string().trim().optional(),
    postcode: z.string().trim().optional(),
    instructions: z.string().trim().optional(),
    payment: z.enum(['account', 'card']),
  })
  .superRefine((v, ctx) => {
    if (v.delivery !== 'site') return;
    if (!v.street)
      ctx.addIssue({ code: 'custom', path: ['street'], message: 'Enter the site street address' });
    if (!v.suburb) ctx.addIssue({ code: 'custom', path: ['suburb'], message: 'Enter the suburb' });
    if (!v.state) ctx.addIssue({ code: 'custom', path: ['state'], message: 'Choose a state' });
    if (!/^\d{4}$/.test(v.postcode ?? ''))
      ctx.addIssue({ code: 'custom', path: ['postcode'], message: 'Enter a 4-digit postcode' });
  });

export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const states = ['NSW', 'ACT', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT'];
