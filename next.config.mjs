import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  poweredByHeader: false,
  // Put <title> and meta description in the <head> of every response, not streamed later,
  // so all crawlers and audit tools see them.
  htmlLimitedBots: /.*/,
  experimental: { optimizePackageImports: ['lucide-react', 'framer-motion'] },
};

export default createMDX({})(nextConfig);
