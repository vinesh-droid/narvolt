import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { UtilityBar } from '@/components/layout/UtilityBar';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SampleDataNote } from '@/components/layout/SampleDataNote';
import { LiveRegion } from '@/components/layout/LiveRegion';
import { MiniCartDrawer } from '@/components/cart/MiniCartDrawer';
import { allowIndexing, site } from '@/lib/site';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'optional',
});
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'optional' });
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'optional',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Narvolt Electrical | Electrical & automation parts',
    template: '%s | Narvolt',
  },
  description:
    'Genuine circuit protection, motor control, automation and panel-build parts. Search by manufacturer part number. Trade accounts on 30-day terms, pickup or fast dispatch.',
  openGraph: { siteName: 'Narvolt Electrical', locale: 'en_AU', type: 'website' },
  icons: { icon: '/favicon.svg' },
  // Hidden from search engines until launch (see allowIndexing in lib/site.ts).
  robots: allowIndexing ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0B57C4' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-ctl focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold"
        >
          Skip to content
        </a>
        <Providers>
          <SampleDataNote />
          <UtilityBar />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <MiniCartDrawer />
          <LiveRegion />
        </Providers>
      </body>
    </html>
  );
}
