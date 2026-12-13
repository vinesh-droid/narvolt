/** Business details. Placeholders in [BRACKETS] must be filled in before launch. */
export const site = {
  name: 'Narvolt',
  tagline: 'Industrial supply',
  legalName: 'Narayan Solutions Pty Ltd',
  address: ['54–74 Dunheved Circuit', 'St Marys NSW 2760', 'Australia'],
  phone: '[PHONE]',
  email: '[EMAIL]',
  abn: '[ABN]',
  hours: '[HOURS]',
  cutOff: '[CUT-OFF TIME]',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

export const isDev = process.env.NODE_ENV !== 'production';
