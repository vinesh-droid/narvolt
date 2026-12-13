/** Business details. Placeholders in [BRACKETS] must be filled in before launch. */
export const site = {
  name: 'Narvolt',
  fullName: 'Narvolt Electrical',
  tagline: 'Electrical',
  /** Registered business name for invoices and the footer. */
  legalName: '[COMPANY]',
  address: ['[ADDRESS]'],
  phone: '[PHONE]',
  email: '[EMAIL]',
  abn: '[ABN]',
  hours: '[HOURS]',
  cutOff: '[CUT-OFF TIME]',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

/**
 * Search engines are told not to list the site until this is turned on.
 * To go live: set the environment variable NEXT_PUBLIC_ALLOW_INDEXING=true (e.g. in Vercel settings).
 */
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

export const isDev = process.env.NODE_ENV !== 'production';
