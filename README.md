# Narvolt Electrical

B2B web store for genuine electrical and automation parts. Built with Next.js 15, TypeScript, Tailwind CSS,
Framer Motion, Radix UI and Zustand.

> **Sample data.** Every part number, spec and price in `/data` is an unverified placeholder
> (`verified: false`). Replace it before going live. Text in `[BRACKETS]` (phone, address, ABN, cut-off
> time, hours, days) also needs real values. Most of these are in `lib/site.ts`.

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer (the LTS version is fine).

```bash
npm install        # once, downloads the libraries
npm run dev        # starts the site at http://localhost:3000
```

Leave `npm run dev` running and open http://localhost:3000 in your browser. Edits to files reload
the page automatically. Stop it with `Ctrl + C`.

`npm install` downloads SheetJS (Excel reading) from `cdn.sheetjs.com`, its official home. The copy
on the npm registry is outdated.

## 2. Scripts

| Command             | What it does                                               |
| ------------------- | ---------------------------------------------------------- |
| `npm run dev`       | Development server with live reload                        |
| `npm run build`     | Production build (also type-checks and lints)              |
| `npm start`         | Serves the production build                                |
| `npm test`          | Unit tests (search, BOM parsing, GST maths, filters, ABN…) |
| `npm run test:e2e`  | Browser test: add to cart → checkout → place order         |
| `npm run lint`      | ESLint                                                     |
| `npm run typecheck` | TypeScript check                                           |
| `npm run format`    | Prettier formats every file                                |

The browser test needs Playwright's Chromium once: `npx playwright install chromium`.

## 3. Where things live

```
app/            One folder per page (URL). app/p/[slug] = /p/abb-s201-c16
components/     Reusable pieces: layout, product, category, search, checkout, explorer…
data/           Seed catalogue: products, categories, brands, panels (explorer), account (demo)
content/guides/ Selection guides written in MDX (Markdown + components)
lib/            Logic: catalog access, search, pricing, GST, BOM parsing, ABN check, filters
store/          Cart, quote list and quick-order state (saved in the browser)
styles/         tokens.css: the design tokens
tests/unit/     Vitest unit tests
e2e/            Playwright browser test
```

## 4. Change the look (design tokens)

All colours, radii, spacing and animation timings are in **`styles/tokens.css`**.
`tailwind.config.ts` maps them to class names (`bg-ink`, `text-signal`, `rounded-card`…), so change a
value in `tokens.css` and it updates everywhere. If you change `--c-ink`, `--c-steel`, `--c-line` or
`--c-signal`, also update the matching `-rgb` value below it.

Fonts (Space Grotesk, Inter, IBM Plex Mono) are set in `app/layout.tsx`. The logo is
`components/brand/Logo.tsx`, the favicon `public/favicon.svg`.

## 5. Edit business details and content

- Phone, email, address, ABN, hours, cut-off: `lib/site.ts`
- Products: `data/products.ts`. Categories and filters: `data/categories.ts`. Brands: `data/brands.ts`
- Explorer panels: `data/panels.ts` (positions on a 760×560 stage; explode offsets are calculated)
- Guides: add an `.mdx` file in `content/guides/` and an entry in `lib/guides.ts`
- Product photos: add image paths to a product's `images` array; until then labelled placeholders show

## 6. Swap the seed catalogue for a real commerce backend

Pages never read `/data` directly. They call functions in **`lib/catalog.ts`**
(`getProductBySlug`, `productsInCategory`, `getBrand`…). To connect Shopify B2B, BigCommerce B2B or
your ERP:

1. Re-implement each function in `lib/catalog.ts` to call the backend's API and map its response to
   the `Product`, `Category` and `Brand` types in `types/catalog.ts`. Keep the function names.
2. If the API calls are asynchronous, make the functions `async` and add `await` where pages call them.
   Server pages already support this.
3. Search is behind `searchProducts()` in `lib/search.ts`. Replace its body with an Algolia or
   Typesense query and keep the `SearchResult` shape.
4. Checkout currently simulates the order (`components/checkout/Checkout.tsx`, `onSubmit`). Point it
   at the backend's order or draft-order API. Card payment is a placeholder: connecting Stripe needs
   a Stripe account and keys.
5. Sign-in and the account page use demo data (`data/account.ts`). Replace with the backend's
   customer accounts.

Prices are stored in **cents** (integers) to avoid rounding errors. `lib/money.ts` formats AUD and
adds GST at 10%.

## 7. Before launch

- [ ] Replace sample products and set `verified: true` on checked parts
- [ ] Fill every `[PLACEHOLDER]` (search the code for `[`)
- [ ] Let search engines list the site: set `NEXT_PUBLIC_ALLOW_INDEXING=true` (hidden until then)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain (used in the sitemap, canonical URLs and OG images)
- [ ] Connect real order, account and payment services
- [ ] Add manufacturer images and datasheet links
