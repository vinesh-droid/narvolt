/** Business details. Placeholders in [BRACKETS] must be filled in before launch. */
export const site = {
  name: 'Narvolt',
  fullName: 'Narvolt Electrical Supplies',
  tagline: 'Electrical supplies',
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

export const isDev = process.env.NODE_ENV !== 'production';
