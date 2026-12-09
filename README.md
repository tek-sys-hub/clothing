# NOIR Menswear — Client Demo

Autumn Winter 2026 luxury menswear storefront and Admin Studio demo built with Next.js 16, React 19, and Tailwind CSS 4.

This repository is a **frontend-only client demo** powered by local mock data with browser `localStorage` persistence—no external backend, database, or environment variables are required to run it.

## Preview

<img src="assets/ui_img.png" alt="NOIR Menswear UI Preview" />

## Project Structure

```
frontend/
  src/
    app/              App Router pages (/, /about, /profile, /admin) and local demo auth API
    admin/            Admin Studio dashboard, modals, local demo store, and session auth
    components/       Storefront UI (runway stage, product rail, collection film, overlays, profile)
    data/             Mock catalog, runway looks, About chapters, orders, clients, and messages
    lib/              Client state store (cart, wishlist, profile, orders), runway math, sanitization
  public/
    brand/            NOIR monogram and full logo
    looks/            Look 01–07 model cutouts
    products/         Garment photography (tops & trousers)
    profile/          Editorial profile banners
    videos/           Collection campaign film (collection.mp4)
assets/               Repository preview assets
```

## Getting Started

1. Move into the frontend directory and install dependencies:

```bash
cd frontend
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Routes & Credentials

- **Storefront**: `/` — Pinned 3D runway hero, synchronized product rail, collection film, filterable catalog, cart, wishlist, and checkout.
- **About**: `/about` — Sticky stacking editorial chapters.
- **Client Profile**: `/profile` — Pre-loaded demo client account (`Aarav Shrestha`) with saved wishlist, past orders, payment methods, and concierge support messaging.
- **Admin Studio**: `/admin` — Manage runway looks, products, categories, orders, clients, site content, and support messages.
  - **Demo Email**: `admin@noir.studio`
  - **Demo Password**: `noir2026` (or click **Auto-fill** on the login screen)

All changes made in the storefront or Admin Studio (new orders, product edits, look updates, content edits, support messages) persist in `localStorage` during the demo session.

## Production Build & Lint

```bash
cd frontend
npm run lint
npm run build
npm run start
```

## Features

- Pinned runway hero with 3D depth-of-field model queue and keyboard/drag navigation across 7 runway looks
- Synchronized vertical product rail scrolling with runway progress
- Custom morphing ring-to-capsule cursor
- Collection film section with scroll-driven editorial typography
- Full shopping cart, wishlist, search, product quick-view, and mock checkout flow
- Client profile portal with order history, addresses, payment methods, and concierge support
- Interactive Admin Studio with live mock catalog, lookbook, order, client, and content management

## Tech Stack

Next.js 16, React 19, Tailwind CSS 4, TypeScript, Lucide React
