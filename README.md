# Glow by Maria – Client (Storefront & Admin Panel)

Frontend for **Glow by Maria – Skin Care Products** (ladyglamourbd.com), a Bangladeshi skin care e-commerce store.
It talks to the REST API in the separate server repo: **glow-by-maria-server**.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4

## Features

**Storefront**
- Home page: hero, delivery & trust strip, hot categories, latest products, tabbed featured products
  (Popular / Top Selling / On Sale / Top Rated), promo banner, category banners, testimonials,
  recently viewed, recommendations, Instagram block, newsletter
- Shop with category, skin-type, price, sale and bestseller filters, search and sorting (shareable URLs)
- Product page with Add to cart / Buy now, wishlist, WhatsApp order, share buttons, delivery charges,
  ingredients, how to use, reviews, related products and JSON-LD SEO
- Cart and one-page checkout: Inside / Outside Dhaka delivery, Cash on Delivery or bKash, coupon codes,
  free-delivery progress
- Order confirmation and order tracking, customer accounts, wishlist, About and Contact (with FAQ)
- Fully responsive, server-rendered catalog pages, floating WhatsApp and Instagram buttons

**Admin panel** (`/admin`)
- Dashboard with revenue, orders, customers, a 14-day revenue chart and low-stock alerts
- Orders, products (image upload), categories, coupons, customers & subscribers (CSV export),
  reviews, messages and store settings

## Getting started

Requirements: **Node.js 20+** and the server running (default `http://localhost:5000`).

```bash
npm install
cp .env.example .env.local    # BACKEND_URL and NEXT_PUBLIC_SITE_URL
npm run dev                   # http://localhost:3000
```

The browser only talks to Next.js: `/api/*` and `/uploads/*` are proxied to the server by the rewrites in
`next.config.ts`, so login cookies stay same-origin and no CORS setup is needed.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Environment variables

| Variable | Description |
|---|---|
| `BACKEND_URL` | URL of the API server (server-side fetches and the `/api` proxy) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used for SEO / Open Graph links |

## Deployment

Deploy to Vercel (or any Node host): set `BACKEND_URL` to the deployed API and
`NEXT_PUBLIC_SITE_URL=https://ladyglamourbd.com`, then build and start. Point the domain at this app.

## Project structure

```
src/
  app/(store)/        storefront pages – home, shop, product, cart, checkout, track, account, …
  app/admin/          admin panel pages
  components/         layout (header, footer), product cards, home sections, admin UI, shared UI
  context/store.tsx   cart, wishlist, recently viewed, user session, settings, toasts
  lib/                API clients (browser + server), types, formatting helpers
public/               logo and static assets
```
