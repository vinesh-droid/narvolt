import type { Config } from 'tailwindcss';

// Values live in styles/tokens.css. Edit them there, not here.
const v = (name: string) => `var(--${name})`;
/** Colour that supports opacity modifiers like bg-ink/5. */
const rgb = (name: string) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

export default {
  content: ['./app/**/*.{ts,tsx,mdx}', './components/**/*.{ts,tsx}', './content/**/*.mdx'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: rgb('c-ink'), deep: v('c-ink-deep') },
        signal: rgb('c-signal'),
        brand: { DEFAULT: rgb('c-brand'), dark: v('c-brand-dark'), soft: v('c-brand-soft') },
        sale: v('c-sale'),
        paper: v('c-paper'),
        card: v('c-card'),
        line: rgb('c-line'),
        steel: rgb('c-steel'),
        'on-dark': v('c-on-dark'),
        eyebrow: v('c-eyebrow'),
        'row-hover': v('c-row-hover'),
        ok: { DEFAULT: v('c-ok-fg'), bg: v('c-ok-bg') },
        lead: { DEFAULT: v('c-lead-fg'), bg: v('c-lead-bg') },
        order: { DEFAULT: v('c-order-fg'), bg: v('c-order-bg') },
        err: { DEFAULT: v('c-err-fg'), bg: v('c-err-bg') },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: { card: v('r-card'), ctl: v('r-ctl'), panel: v('r-panel') },
      maxWidth: { content: v('max-w') },
      spacing: { gutter: v('gutter'), tap: v('tap') },
      minHeight: { tap: v('tap') },
      minWidth: { tap: v('tap') },
      transitionDuration: { fast: v('d-fast'), base: v('d-base'), slow: v('d-slow') },
      transitionTimingFunction: { out: v('ease-out') },
      boxShadow: { lift: v('shadow-lift') },
    },
  },
  plugins: [],
} satisfies Config;
