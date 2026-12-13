import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  poweredByHeader: false,
  // Put <title> and meta description in the <head> of every response, not streamed later,
  // so all crawlers and audit tools see them.
  htmlLimitedBots: /.*/,
  // Until launch, every response (pages, images, files) carries a noindex header.
  async headers() {
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true') return [];
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
  experimental: { optimizePackageImports: ['lucide-react', 'framer-motion'] },
};

export default createMDX({})(nextConfig);
