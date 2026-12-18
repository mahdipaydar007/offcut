# OFFCUT — handoff audit and remaining work

## Scope of this handoff

The supplied archive was inspected before editing. It contains a React 18 + TypeScript + Vite 6 application with Sass, React Router 7, Zustand, GSAP/ScrollTrigger and Lucide icons. It contains 20 product records and five curated collection records. The supplied archive did not include the referenced campaign/product image files.

The project was kept intact: routes, product IDs/slugs, catalogue records, cart/wishlist stores, and shopping UI were retained. No dependency versions were intentionally changed.

## Changes in this code-only pass

- Added route-aware document titles, meta descriptions and Open Graph title/description updates.
- Centralized product-page metadata in the shared application shell instead of mutating it separately inside the product page.
- Improved mobile navigation control semantics with an explicit button type, accessible label, expanded state and controlled navigation target.
- Added explicit search panel control semantics, a labelled close control and a polite live region for search results.
- Added Escape-key dismissal for the open navigation and search panel.
- Hardened wishlist updates so unknown product slugs are ignored and persisted entries are filtered and de-duplicated.
- Replaced the previous README's aspirational/partly inaccurate project structure with instructions matching the actual repository and clearly documented demo limitations.

## Existing functionality preserved

- Home, shop, product detail, collections, manifesto, cart, wishlist, checkout and fallback routes.
- Product identifiers, slugs, catalogue descriptions, variant IDs and stock values.
- Local-storage cart/wishlist persistence.
- Product search, filtering, sorting and load-more behavior.
- Product size/colour selection, add-to-cart and quantity controls.
- Existing GSAP motion and reduced-motion handling.
- Existing visual styles and asset path references.

## Important limitations — not represented as completed

- Checkout is a local demo and does not process payments or create real orders.
- No commerce backend, authentication, payment provider, shipping provider, live inventory API or order management is configured.
- Newsletter submission is not connected to a mailing-list service.
- Product variant entries share a common image path per product; unique colour photography is not present in the data.
- The archive intentionally omits all referenced `/images/` media. The corresponding assets must be restored separately under `public/images/`.
- Footer social links are generic platform links, not verified OFFCUT profile URLs.
- SEO metadata is updated client-side; full server-rendered SEO/social previews would require prerendering or SSR and a verified canonical production domain.

## Validation status

A production build was attempted using the available workspace. It could not be completed because the local `node_modules` directory was incomplete (missing TypeScript type packages). `npm ci` was attempted twice but did not complete in the available execution environment. Therefore, a successful TypeScript check, Vite production build, browser test, responsive visual test or end-to-end regression test cannot honestly be claimed.

Run these commands after extracting the archive in an environment with npm registry access:

```bash
npm ci
npm run typecheck
npm run build
npm run preview
```

Then perform browser testing for all routes and shopping flows, including mobile navigation, filters, cart persistence, wishlist persistence, reduced motion and keyboard operation.

## Production launch gate

This package is a cleaned-up frontend code handoff, not a launch-ready commercial store. Do not accept real orders or customer payment details until the commerce backend, payment processing, server-side stock/price validation, shipping/tax rules, privacy/legal requirements and real business contact/social details are integrated and tested.
