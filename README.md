# OFFCUT®

Editorial fashion storefront concept built with React, TypeScript, Vite, Sass, GSAP, React Router and Zustand.

## Requirements

- Node.js 20.19+ or 22.12+ (compatible with Vite 6)
- npm

## Setup

```bash
npm ci
npm run dev
```

Vite prints the local development URL. To create and preview a production build:

```bash
npm run typecheck
npm run build
npm run preview
```

## Project structure

```text
offcut_out/
├── public/
│   └── logo.svg
├── src/
│   ├── app/           # Router, lazy-loaded pages and route transitions
│   ├── components/    # Shared shell, product cards and error boundary
│   ├── data/          # Product and collection catalogue
│   ├── pages/         # Home, shop, product, collections, about, cart, checkout, wishlist
│   ├── stores/        # Persistent cart and wishlist state
│   ├── styles/        # Global design system and responsive styling
│   ├── main.tsx
│   └── types.ts
├── index.html
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Included functionality

- Client-side routes for the homepage, shop, product details, collections, manifesto, cart, wishlist and checkout.
- Product search, category filtering, price and size filters, sorting and incremental loading.
- Product colourway and size selection.
- Persistent cart and wishlist using browser local storage.
- Quantity controls, stock bounds, cart totals and a demo checkout flow.
- GSAP/ScrollTrigger motion with reduced-motion handling.
- Responsive SCSS layouts and route-level page titles/descriptions.

## Media intentionally excluded

This delivery is code-only. Product and campaign image files are not included. The application references its original image paths under `public/images/`; restore the corresponding image directory from your media archive to display the intended photography. Product records, image paths and identifiers have been retained. No replacement or placeholder photography has been generated.

## Important production limitations

This repository is a frontend storefront/demo, not a complete commercial commerce system:

- Checkout is explicitly simulated. There is no payment provider, order API, tax calculation service, shipping integration or server-side inventory reservation.
- Product catalogue and stock values are local TypeScript data, not a live commerce backend.
- Newsletter submission displays an honest demo notice; no mailing-list provider is connected.
- Account navigation/authentication and customer accounts are not implemented.
- Social footer links currently point to generic platform homepages and should be replaced with OFFCUT's verified profiles.
- Product colour variants currently share their product's source image. Supply the correct colour-specific assets when available.

Do not collect real customer information or accept real orders with this demo build. A production launch requires a backend/commerce platform, payment integration, server-side validation, privacy/legal review and verified brand/business details.

## Validation

Run `npm ci`, `npm run typecheck` and `npm run build` in an environment with package-registry access. This source-only handoff does not include `node_modules` or generated build output.
