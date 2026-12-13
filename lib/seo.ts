import { site } from './site';

/** Renders a JSON-LD <script> payload safely. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

export const absolute = (path: string) => new URL(path, site.url).toString();
