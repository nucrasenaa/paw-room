# PAW ROOM storefront

One-page catalog demo for PAW ROOM Co., Ltd. built with Next.js, Tailwind CSS and a static export for Cloudflare Pages.

- 52 product records with downloaded product images, all priced at no more than ฿1,500.
- Product detail dialog with contact actions, no cart and no payment flow.
- Product data references Central Online and should be checked with the shop before production use.
- `NEXT_PUBLIC_SITE_URL` controls the canonical URL and Open Graph metadata.

## Local

```bash
npm install
npm run dev
```

## Cloudflare Pages

```bash
npm run build
npx wrangler deploy --dry-run
```

The static output is in `out/` and `wrangler.toml` points Cloudflare at that directory.
