# AGENTS.md — OFFCUT® complete project handbook

> Last updated: 2026-12-19 (local system time, UTC+03:30)
> Repository: `https://github.com/mahdipaydar007/offcut.git`
> Branch: `main`
> Current synced commit before this file was added: `259489fa67a130549e6417211db8fd9eae965f26` (`Add liquid animated 404 page and Vercel SPA rewrite`)
> This handbook was written from a full read of the repository, git history, and the saved local OpenCode session telemetry. It intentionally records limitations, stale docs, and UI defects as well as working behavior.

## 1. What this project is

OFFCUT® is an editorial fashion-storefront concept/portfolio demo. The brand voice and design are stark, sculptural, and restrained: oversized display type, serif italic accents, mono metadata, warm off-white paper, near-black ink, and an oxide-red accent.

It is a browser-only single-page application built with:

- React `18.3.1` + React DOM `18.3.1`
- TypeScript `5.7.3` (`strict`, bundler resolution, no emit)
- Vite `6.4.6` + `@vitejs/plugin-react` `4.7.0`
- React Router DOM `7.18.7` (`BrowserRouter`, nested routes, lazy pages)
- Zustand `5.1.0` + `persist` middleware for cart and wishlist
- GSAP `3.15.1` + `ScrollTrigger` for page motion and scroll reveals
- Sass `1.109.0` with one global stylesheet (`src/styles/main.scss`)
- `lucide-react` `0.468.0` for icons
- `@gsap/react` `2.1.2` is installed but not imported anywhere

The store is a demo, **not a real commerce system**. It has no server, database, auth, payment processor, shipping/tax service, live inventory, newsletter provider, or real order creation. See §13 for the full limitation list.

### Current state at time of writing

- All application source, config, and media are on `main`, synced with `origin/main`.
- Latest pushed commit `259489f` added the animated SVG 404 page, liquid filter, proximity interaction, and `vercel.json` SPA fallback.
- `npm run typecheck` and `npm run build` passed after the 404 work; prior browser verification using headless Chrome covered desktop/mobile pages and interaction without reported runtime errors. There is no committed test suite.
- This `AGENTS.md` file is new and uncommitted until someone chooses to commit it.
- Vercel is connected to the GitHub repo and is expected to redeploy automatically on pushes to `main`; live deployment state/domain were not verified from this workspace.

## 2. Quick start and commands

Requirements (from `README.md`):

- Node.js `20.19+` or `22.12+` (Vite 6 compatible). The environment used for the latest work was Node `24.24.0`, npm `11.21.3`.
- npm

```bash
npm ci                 # reproducible install from package-lock.json
npm run dev            # Vite dev server
npm run typecheck      # tsc -b --pretty
npm run build          # tsc -b && vite build -> dist/
npm run preview        # preview production build
```

Important:

- There is **no** `lint`, `test`, `format`, or `e2e` script and no ESLint/Prettier/test framework/config in the repo. Do not claim those checks exist.
- The project uses `type: "module"` and strict TypeScript. `noUnusedLocals` and `noUnusedParameters` are `false`.
- After meaningful changes run `npm run typecheck && npm run build` and manually test all routes/affected flows. There is no automated regression safety net.
- `package.json` includes an `allowScripts` field allowing `@parcel/watcher@2.6.0` and `esbuild@0.25.12`.
- `vite.config.ts` is minimal: only `react()` plugin. No aliases, proxies, or env config.
- Vercel does not have a committed `vercel.json` build command/output override; it only contains rewrites. Vercel normally detects Vite and runs `npm run build` with output `dist`. If project settings were customized, they live in the Vercel dashboard, not git.

## 3. Directory and file tree

Physical line counts are included where useful, but many TSX/SCSS files were written with very long single lines, so physical line count understates code size.

```text
offcut/
├── AGENTS.md                     # this handbook (new)
├── .gitignore
├── LICENSE                       # MIT
├── README.md                     # setup + limitations; partly stale about media
├── SITE_AUDIT.md                 # previous handoff/audit; stale about media
├── index.html                    # HTML shell, SEO baseline, Google Fonts, root div
├── package.json
├── package-lock.json
├── tsconfig.json                 # references app + node configs
├── tsconfig.app.json             # src, ES2020, strict, react-jsx, noEmit
├── tsconfig.node.json            # vite.config.ts
├── vercel.json                   # SPA rewrite all paths -> /index.html
├── vite.config.ts
├── public/
│   ├── logo.svg                  # simplistic SVG wordmark favicon
│   └── images/                   # ~58 MB, 61 files: 30 WebP + 30 PNG masters + credits
│       ├── IMAGE-CREDITS.md
│       ├── <25 top-level PNG/WebP pairs: 20 products + 5 editorial images>
│       └── Collections/
│           └── <5 collection PNG/WebP pairs>
└── src/
    ├── main.tsx                  # React root, StrictMode, ErrorBoundary, global SCSS
    ├── types.ts                  # Variant, Product, CartLine types (7 physical lines)
    ├── app/
    │   └── App.tsx               # BrowserRouter, lazy pages, route curtain, routes
    ├── components/
    │   ├── ErrorBoundary.tsx     # class error fallback, role=alert, reload button
    │   ├── ProductCard.tsx       # reusable product tile + wishlist heart
    │   └── Shell.tsx             # announcement, header/nav/search, footer, metadata
    ├── data/
    │   └── products.ts           # 20 products, 5 collections, palette helper (31 lines)
    ├── pages/
    │   ├── Home.tsx              # hero, intro, selected pieces, campaign, etc. (63)
    │   ├── Shop.tsx              # filtering/search/sort/load more (10 long lines)
    │   ├── ProductPage.tsx       # PDP, color/size/qty, size modal (57)
    │   ├── Collections.tsx       # collection overview + collection detail (138)
    │   ├── About.tsx             # manifesto page (10)
    │   ├── Cart.tsx              # bag + shipping estimate (11)
    │   ├── Checkout.tsx          # demo checkout + success (15)
    │   ├── Wishlist.tsx          # saved products (9)
    │   └── NotFound.tsx          # liquid animated SVG 404 page (288)
    ├── stores/
    │   ├── cartStore.ts          # persisted Zustand cart (56)
    │   └── wishlistStore.ts      # persisted Zustand wishlist (11)
    └── styles/
        └── main.scss             # entire global design system + all pages (401 lines)
```

No `.env*` files, no backend/API layer, no service worker, no PWA manifest, no analytics, no CI workflows, no tests, no Husky/hooks, and no Docker config exist in the repo.

## 4. Runtime architecture and data flow

### Entry and providers

1. `index.html` mounts `<div id="root">`, loads `/src/main.tsx`, sets baseline title/description/OG/Twitter metadata, theme color `#171715`, favicon `/logo.svg`, and Google Fonts (`DM Sans`, `DM Mono`, `Instrument Serif`).
2. `src/main.tsx` renders `<React.StrictMode><ErrorBoundary><App/></ErrorBoundary></React.StrictMode>`.
3. `src/app/App.tsx` creates `<BrowserRouter>`, renders the fixed `.transition-curtain` div, `RouteMotion`, and `Suspense` around nested routes.
4. `RouteMotion` watches `location.pathname`; most pages are lazy-loaded and render inside a `.route-fade` wrapper. `Shell` is the persistent parent route containing header/footer and `<Outlet/>`.
5. `ErrorBoundary` catches render errors and shows an inline fallback with “Something went <em>off-cut.</em>” and a reload button; it does not reset state or report to a service.

### Routes

| Path | Page component | Notes |
| --- | --- | --- |
| `/` | `Home` (lazy) | Editorial landing page |
| `/shop` | `Shop` (lazy) | Catalogue/search/filter/load more |
| `/product/:slug` | `ProductPage` (lazy) | Product detail; dirty slugs show inline “Piece not found.”, not `NotFound` |
| `/collections` | `Collections` (lazy) | Collection overview editorial list |
| `/collections/:slug` | `Collections` (lazy) | Collection detail grid; dirty slugs show inline “Set not found.”, not `NotFound` |
| `/about` | `About` (lazy) | Manifesto |
| `/cart` | `Cart` (lazy) | Bag |
| `/wishlist` | `Wishlist` (lazy) | Saved pieces |
| `/checkout` | `Checkout` (lazy) | Demo checkout |
| `*` | `NotFound` (eager) | Branded animated 404 page |

`NotFound` is imported eagerly; all other pages are lazy via dynamic imports returning named exports. There are no nested product/collection child routes and no account/login routes.

### Route transitions (`RouteMotion`)

- Uses `useLocation`, `.transition-curtain` (fixed, oxide, `scaleY(0)` default), and `.route-fade`.
- If `prefers-reduced-motion: reduce`: clears `.route-fade` inline styles with `gsap.set(..., { clearProps: 'all' })`.
- No overlay fallback: fades/slides `.route-fade` in (`autoAlpha: 0, y: 16` -> visible, `power3.out`, 0.65s).
- With overlay: sets curtain `scaleY(1)` from bottom; animates to 0 from top (`power4.inOut`, 0.7s); fades route content in (`autoAlpha: 0, y: 22` -> visible, 0.55s, `power3.out`, overlapping at `-0.25`). Kills timeline on cleanup.

### Shared shell (`src/components/Shell.tsx`)

- Reads cart item count (sum of quantities) and wishlist slug count from stores.
- On every `loc.pathname` change:
  - closes menu/search,
  - scrolls window to top (`behavior: 'auto'`),
  - animates header `y: -18, opacity: 0` -> `y: 0, opacity: 1` over 0.55s `power3.out` unless reduced motion.
- Renders:
  - `.announcement` with `aria-label` and text `COMPLIMENTARY SHIPPING ON ORDERS OVER €180` (current markup is a single span; older marquee CSS for `.announcement-track` remains in SCSS).
  - `.site-header` with mobile menu button (`type="button"`, `aria-controls="primary-navigation"`, `aria-expanded`, label changes Open/Close), wordmark `OFFCUT®`, desktop nav (`Home`, `Shop`, `Collections`, `Manifesto` via `NavLink`), search toggle (`aria-controls="site-search-panel"`, `aria-expanded`), wishlist link with optional count badge, cart link with count.
  - Search panel when open: search icon, autofocus input, close button with `aria-label="Close search"`, up to 5 live results matching query against product `name`, `category`, `description`, `material`, `fit` (case-insensitive), links to product pages, polite `aria-live` region, empty message “No pieces found. Try another term.”.
  - `<main><Outlet/></main>`.
  - Footer: wordmark/statement, Explore links, Follow links currently pointing to generic `https://instagram.com` and `https://pinterest.com` with `target="_blank" rel="noreferrer"`, copyright, statement, and Back to top control that smooth-scrolls to top.
- Global keydown listener closes menu/search on `Escape`.
- Metadata effect:
  - Normalizes trailing slashes (except `/`).
  - Matches `/product/:slug` and `/collections/:slug` against catalog.
  - Known page title map:
    - `/`: `OFFCUT® — Wear outside the lines`
    - `/shop`: `Shop the collection — OFFCUT`
    - `/collections`: `Collections — OFFCUT`
    - `/about`: `Manifesto — OFFCUT`
    - `/cart`: `Your bag — OFFCUT`
    - `/wishlist`: `Wishlist — OFFCUT`
    - `/checkout`: `Checkout — OFFCUT`
  - Product title: `${name} — OFFCUT`; collection title: `${name} — OFFCUT`; unknown route: `Page not found — OFFCUT`.
  - Description: product `description + " Shop {name} at OFFCUT."`; `/shop` custom copy; everything else generic brand description.
  - Updates `document.title`, `meta[name="description"]`, `meta[property="og:title"]`, and `meta[property="og:description"]` client-side. It does **not** update `og:image`, `og:url`, Twitter tags, canonical, or route-specific structured data.

### `ProductCard`

- Uses `product.variants[0]` image/color for card display.
- Image link to `/product/:slug`; first card gets `loading="eager"`, others `loading="lazy"`, `decoding="async"`.
- Wishlist heart overlay toggles slug with `aria-pressed`, `aria-label`, filled heart when saved.
- Metadata name/category/price; mini color swatches from all variants.
- Sets CSS variable `--delay` for stagger but final CSS disables legacy card entrance animation; GSAP/ScrollTrigger handles actual entrances on home/shop/collections.
- `product.badge` is not rendered anywhere.

## 5. Page-by-page behavior

### Home (`src/pages/Home.tsx`)

Sections in order:

1. **Hero**: `/images/campaign-offcut.webp` (`fetchPriority="high"`), shade overlay, kicker `INDEPENDENT CLOTHING`, three-line headline `WEAR / OUTSIDE THE / LINES.`, copy, CTA to `/shop`, vertical side note.
2. **Intro band**: `WE DON'T DESIGN FOR THE ROOM. / WE DESIGN FOR THE EXIT.` plus circled `O—C` mark.
3. **Selected pieces**: `products.slice(0, 4)` (ids 01–04) with “VIEW ALL PIECES” link.
4. **Campaign**: `/images/CollectionCampaign.webp`, copy `Less noise. / More intent.`, manifesto link `/about`, stamp `EST. 2026`.
5. **Collection tiles**: `collections.slice(0, 3)` (After Hours, Silent Form, Raw Structure), linked to `/collections/:slug`.
6. **Ticker**: `BUILT FROM CONTRAST ✳ CUT WITH INTENT ✳ MADE TO MOVE`.
7. **Final picks**: `products.slice(8, 12)` (ids 09–12: Fray Denim, Cutline Jacket, Vesper Tailored Coat, Offset Trench).
8. **Newsletter**: email form with required/type=email native validation. On valid submit it only sets status text: “This storefront is a demo. Newsletter sign-up is not connected yet.” Invalid submit sets an error message and calls `reportValidity()`. No network request or persistence.

Motion (all skipped when reduced motion):

- GSAP context + ScrollTrigger registered at module scope.
- Hero timeline: image scale 1.13→1.05 (1.8s), kicker, line-mask title lines, copy/CTA, side note.
- Intro band lift/scale, section headings and product cards scroll reveals.
- Campaign image settle and copy stagger; collection tiles stagger; ticker paragraph reveal; newsletter children reveal.
- Desktop ≥900px: light hero image `yPercent: 5` scrub linked to hero scroll.
- `ScrollTrigger.refresh()` after setup; context reverted on unmount.

### Shop (`src/pages/Shop.tsx`)

Local state: `category` (`All` default), `sort` (`featured` default), `search`, `filters` (panel open), `maxPrice` (`300` default), `size` (`All` default), `visible`, `batchSize`.

- Page size: `6` when `max-width: 700px`, otherwise `20`; resize listener updates batch/visible when crossing breakpoint.
- Categories: `All`, `Outerwear`, `Tailoring`, `Tops`, `Bottoms`, `Dresses`.
- Filter predicate: category match, `price <= maxPrice`, size included or All, and text includes search over `name + description` only.
- Sorts: featured (source order), `low` price ascending, `high` price descending, `az` name localeCompare. Sorting mutates the filtered array created from `products.filter`, which is safe because filter returns a new array.
- UI: compact page hero “Find your form.”, category tabs, search input, Filters toggle, sort select (`Featured`, `Price: low to high`, `Price: high to low`, `Name: A to Z`), expandable filter panel (max-price range 50–300 step 5; sizes XS/S/M/L/XL and 28/30/32/34/36; match count; Clear All), count line `SHOWING X OF Y PIECES`, product grid, Load More button showing remaining count when more than visible, empty state with Reset Collection.
- Changing category/search/price/size resets visible to current batch; sort changes reset too.
- GSAP reveals each `.shop-grid .product-card` on scroll (`once: true`) after filtering/visible changes unless reduced motion.
- **Known catalogue defect**: Vesper Tailored Coat costs €310, but `maxPrice` defaults/maxes at €300, so it is always excluded from `/shop` results via UI. It still appears on Home final picks and in the Silent Form collection detail.
- Mobile CSS changes the shop into full-viewport product chapters (`min-height: calc(100svh - 104px)`), not a standard grid.

### ProductPage (`src/pages/ProductPage.tsx`)

- Looks up product by `slug`; if missing renders `.empty-results` with “Piece not found.” and a shop link.
- State: selected variant index (default 0), selected size (empty), quantity (1), added flag, notice text, sizeError, sizeGuide modal, recentlyViewed list.
- On slug/product change: resets selections; reads `localStorage['offcut-recently-viewed']` inside try/catch, filters valid slugs excluding current, takes up to 4 for display, and stores `[current, ...previous unique]` capped at 8.
- UI: breadcrumbs (back to shop + category), main contained product image for selected variant with `key={variant.id}` and CSS `variant-swap` animation, caption, eyebrow/category, name, price, description, detail rule, color selector buttons (aria-label/pressed), size selector buttons, size-guide trigger, stock note, quantity +/- bounded to 1…stock, Add to bag (disabled when stock < 1), wishlist button, feedback message, specs (material, fit, construction list), shipping note.
- Size required: pressing Add without size sets error and scrolls size options into view with smooth scroll; prominent error box with `role="alert"`.
- Add to bag calls cart store `add({ productId, variantId, size }, qty)`; shows returned warning/error or “Added to your bag.” and toggles added UI.
- Variant note explicitly says color-specific photography is unavailable and original image is shown without artificial color alteration; all variants share one product image path.
- Size guide modal: backdrop click or X closes; shows available sizes and `product.fit`; explicitly notes individual garment measurements are absent. Modal has `role="dialog" aria-modal="true"` and labelled heading but no focus trap, no Escape-close handler (global Shell Escape only closes menu/search), and no body scroll lock.
- Related: same-category products excluding current, up to 4.
- Recently viewed section shows valid prior products (up to 4) with ProductCards.
- No page-specific metadata now; Shell owns metadata. Image zoom CSS classes exist (`product-zoom`, `gallery-main`) but final SCSS disables transforms with `!important`, so no visible zoom.

### Collections (`src/pages/Collections.tsx`)

One component handles both routes via optional `slug`.

**Overview `/collections`** (`<main className="collections-redesign">`):

- Masthead: `Wear it / together.` + intro copy.
- Editorial list of all 5 collections, alternating image/content order (`index % 2` reversed), each with image linking to detail, name/link label, title/copy, product rows (thumbnail, name, category, price), and “EXPLORE …” CTA.
- `model` variable (`model-m01`, `model-f01`, `model-f02`) is computed but never rendered/used.
- End note “Build a wardrobe. / Not a uniform.” and link to `/shop`.
- Motion: GSAP + ScrollTrigger at module scope; masthead title words `yPercent`/rotate reveal; copy fade; each `.collection-edit` timeline scrub-free reveal on enter and reverse on leave (image clip-path/scale/opacity, content stagger, product-row stagger). Hover listeners animate collection image scale (1→1.045) and product-row thumb scale (1→1.09); cleanups remove listeners. Reduced motion skips animation setup.
- Note: returns `<main>` even though `Shell` already wraps `<Outlet/>` in `<main>` → nested `<main>` landmark issue on both collection routes.

**Detail `/collections/:slug`** (`<main className="page-wrap collection-detail collection-redesign">`):

- Looks up collection; missing shows `.empty-results` “Set not found.” with link to `/collections` (no Shared Back). 
- Topline “ALL COLLECTIONS”, heading name + collection copy, grid of matching products using resolved product slugs (invalid slugs ignored), ProductCard grid.
- Motion: GSAP heading reveal and grid card stagger; still runs overhead listener queries for `.collection-edit-*` that do not exist in detail view.

### About (`src/pages/About.tsx`)

- Hero with `/images/About_BrandManifesto.webp`, eyebrow `A NOTE ON INTENTION — OFFCUT 026`, headline “Not made / to fit in.”
- Manifesto statement section.
- Two-column “01 — THE CUT / Shape is everything.” section with brand paragraph (the numbering is part of the existing manifesto content, not a generated page section label).
- Image section with `/images/OFFCUTpoitnofview.webp` and overlay “BUILT FROM CONTRAST. / CUT WITH INTENT.”
- Closing “Wear your own direction.” with link to shop.
- Motion: GSAP hero children fade/slide and scroll-triggered reveals for statement/headings/paragraphs on desktop/mobile; reduced motion skips.

### Cart (`src/pages/Cart.tsx`)

- Reads cart lines, remove, setQuantity.
- Re-validates each line against products/variants/sizes (`safeLines`), silently dropping stale/invalid persisted lines without mutating store.
- Subtotal = sum `price * quantity`; shipping = `0` when subtotal is `0` or `>= 180`, else `12`; UI displays `Complimentary` or euros with 2 decimals; total = subtotal + shipping.
- Empty state with shop CTA.
- Lines show linked image, product name, color — size, unit price, quantity +/- (disabled at stock), remaining stock note, remove button.
- Summary shows order summary, shipping progress message (“Add €X for complimentary shipping.” or applied), Continue to Checkout, and “Demo checkout — No payment will be collected.”
- Currency formatting: item/subtotal/total via `toFixed(2)`; if data changes, stale lines disappear from view but remain in store until next valid action/migration.

### Checkout (`src/pages/Checkout.tsx`)

- Re-validates lines against products/variants/sizes; computes subtotal and shipping (`subtotal >= 180 ? 0 : 12`) and total.
- `done` success view replaces the page: “DEMO ORDER COMPLETE / Good choice. Wear it well.” with note that order was completed locally, no payment/shipment, link back to shop.
- Empty cart view: “Nothing to check out.” with shop link.
- Checkout form: required first name, last name, email (`type=email`), address, city, postal code, country select (Germany, France, Netherlands, United Kingdom, United States). Native validation + custom form error messages; stock recheck (`line.quantity > variant.stock`) reports changed availability.
- On successful submit: clears cart immediately, sets `done`, scrolls to top. Form data is never stored or sent anywhere.
- Summary renders item thumbnails, names, options × quantity, line totals, subtotal, shipping, total.
- No payment fields, tax engine, order ID, or backend call. Refreshing after success returns empty checkout because cart was cleared and no order exists.

### Wishlist (`src/pages/Wishlist.tsx`)

- Reads `slugs` from wishlist store; filters catalogue to saved products; shows count heading (`X saved piece/pieces`) and ProductCard grid.
- Empty state: “Nothing saved yet.” and shop CTA.

### NotFound (`src/pages/NotFound.tsx`)

This is a single-section custom 404, no scroll triggers, rendered by wildcard route and also reached if user visits an unknown path. It is **not** shown for invalid product/collection slugs (those pages handle their own not-found messages).

Markup/content:

- `<section className="not-found" ref={root} aria-labelledby="not-found-title">`.
- Left content: eyebrow `Error 404`, masked title lines “Lost” / “*form.*”, copy “This page has been cut from the collection.”, CTA link to `/shop` “Return to the shop”.
- Right: inline SVG `.not-found-code` `viewBox="0 0 760 380"`, decorative `aria-hidden="true"`, `focusable="false"`, not text `404`.
- Digits: three `<g>` groups each with shared `filter="url(#offcut-liquid)"`: left `4`, `0`, right `4`. The `4`s use `var(--ink)`; zero strokes use `var(--oxide)`. Base stroke width `36`, round caps/joins, `fill="none"`, `pathLength={1}`.
- Geometry constants:
  - Left 4: diagonal `(180,30) → (20,255)`, bar `(20,255) → (220,255)`, stem `(180,30) → (180,350)`. Collapsed `from` line for each is a horizontal line around y=190.
  - Right 4: diagonal `(700,30) → (540,255)`, bar `(540,255) → (740,255)`, stem `(700,30) → (700,350)`; same horizontal collapsed origins.
  - Zero: center `(380,190)`, radius rx=100, ry=150, kappa `0.55228475`; four cubic Bézier arcs from top → right → bottom → left → top. Each arc has `from` = transformed with scale `(0.36,0.14)` and rotation `-0.24` around zero center, and `breath` = margin scale `(1.035,0.97)` around center.
- Liquid SVG filter `#offcut-liquid`: region `x/y=-70%`, `width/height=240%`, `colorInterpolationFilters="sRGB"`:
  - `feTurbulence` fractalNoise `baseFrequency="0.010 0.014"`, `numOctaves="2"`, `seed="7"`.
  - `feDisplacementMap` (`SourceGraphic` displaced by noise) `scale="11"`, R/G channels (`in2="noise"`), class `.not-found-liquid-map`.
  - `feGaussianBlur stdDeviation="9"` on displaced result.
  - `feColorMatrix` threshold/goo matrix `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7`.
  - `feComposite operator="atop"` merges original liquid with thresholded goo.
  - final `feGaussianBlur stdDeviation="0.4"`.
  - Purpose: strokes within each digit visually merge as one liquid shape; separate digit groups each have their own filter instance so digits do not fuse into each other.
- Motion (skipped entirely for `prefers-reduced-motion: reduce`; reduced motion shows final static geometry):
  - Entry paths set to collapsed `from` d, `strokeDasharray: 1`, `strokeDashoffset: 1`; timeline `power4.out`: kicker/title/copy/CTA reveal; each path morphs to final `d` over 1.3s `power3.inOut` starting `0.14 + index*0.055`, simultaneously dash draws to offset 0 over 1.1s `power2.inOut`.
  - Zero arcs loop `d` to breath variant for 4.4s, delay 2.2s, `sine.inOut`, repeat -1 yoyo.
  - Liquid displacement map loops `scale` 11→17 over 4.2s, delay 0.8s, `sine.inOut`, repeat -1 yoyo.
- Proximity pointer interaction (non-touch pointer only, skipped under reduced motion):
  - Samples each path using `getTotalLength()` every ~14 SVG units (minimum 10 samples), caching points in viewBox coordinates.
  - Section listens `pointermove` and `pointerleave`; ignores `pointerType === 'touch'`; coordinates converted from client to viewBox `760×380` via SVG bounding rect; throttled with `requestAnimationFrame`.
  - For each path find nearest sample within radius `120` viewBox units; smoothstep falloff `f*f*(3-2*f)`, `f = 1 - dist/120`. `strongest` is max influence across all paths.
  - Desired stroke width: if strongest > 0, `36 * (1 + 0.7 * influence - 0.16 * strongest * (1 - influence))`; otherwise `36`. This lets nearby paths thicken up to ~1.7× while farther paths shrink to ~0.84×, then reset to 36.
  - `gsap.quickTo(path, 'strokeWidth', { duration: 0.32, ease: 'power3.out' })` per path; on leave cancels rAF and resets all to 36; cleanup removes listeners, cancels frame, kills quickTo tweens, and reverts GSAP context.
- CSS: `.not-found` paper background, 5.2% side padding, min-height `clamp(560px, 72vh, 760px)`, inner grid 2 columns, responsive stack at ≤700px with SVG first (`order: -1`), title/clamp typography, SVG overflow visible and non-interactive (`pointer-events: none`). No extra guide copy, numbering, or decorative dots were added, per the user's brief.

## 6. Catalogue data (`src/data/products.ts`)

Types (`src/types.ts`):

```ts
type Variant = { id: string; color: string; hex: string; image: string; stock: number };
type Product = {
  id: string; slug: string; name: string; category: string; price: number; description: string;
  material: string; fit: string; construction: string[]; model: 'm01' | 'f01' | 'f02';
  variants: Variant[]; sizes: string[]; badge?: string;
};
type CartLine = { key: string; productId: string; variantId: string; size: string; quantity: number };
```

`palette(colors, image)` helper maps each `[color, hex]` to `{ id: \`${color.toLowerCase().replace(/ /g,'-')}-${i}\`, color, hex, image, stock: 12 + i * 3 }`. Therefore every product has 3 variants with stocks **12, 15, 18** in that order, sharing the product-level image path. All product IDs are zero-padded strings; slugs are kebab-case. Data is static; stock is never reduced by orders/checkout.

### Products (20 total)

Categories: Outerwear 5, Tailoring 1, Tops 6, Bottoms 5, Dresses 3. Price range €58–€310. Every product has 3 colorways. Sizes vary (4 or 5). `badge: 'New'` exists only on Axis Overshirt but is not rendered. `model` values `m01/f01/f02` are not referenced by any page/component (legacy/media metadata). All product images live at `/images/<file>.webp`.

| ID | Name | Slug | Category | Price | Model | Sizes | Colorways (hex) | Image file |
| --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| 01 | Axis Overshirt | `axis-overshirt` | Outerwear | €145 | m01 | XS,S,M,L,XL | Charcoal `#30302E`, Bone `#E5DFD3`, Olive `#666B50` | `AxisOvershirt.webp` |
| 02 | Ruin Bomber | `ruin-bomber` | Outerwear | €220 | m01 | S,M,L,XL | Black `#171715`, Oxide `#7B332D`, Slate `#777A7B` | `RuinBomber.webp` |
| 03 | Split Seam Blazer | `split-seam-blazer` | Tailoring | €265 | m01 | S,M,L,XL | Charcoal `#383835`, Taupe `#9A8E7C`, Black `#171715` | `SplitSeamBlazer.webp` |
| 04 | Raw Hem Hoodie | `raw-hem-hoodie` | Tops | €115 | m01 | XS,S,M,L,XL | Ash `#999994`, Black `#171715`, Faded Plum `#69535F` | `RawHemHoody.webp` |
| 05 | Concrete Wide Trouser | `concrete-wide-trouser` | Bottoms | €155 | m01 | XS,S,M,L,XL | Black `#171715`, Stone `#B4AA9B`, Olive `#666B50` | `ConcreteWideTrouser.webp` |
| 06 | Drift Cargo Trouser | `drift-cargo-trouser` | Bottoms | €165 | m01 | S,M,L,XL | Charcoal `#383835`, Khaki `#8A876D`, Black `#171715` | `DriftCargoTrouser.webp` |
| 07 | Static Longsleeve | `static-longsleeve` | Tops | €78 | m01 | XS,S,M,L,XL | Bone `#E5DFD3`, Black `#171715`, Oxide `#7B332D` | `StaticLongsleeve.webp` |
| 08 | Form Rib Tank | `form-rib-tank` | Tops | €58 | m01 | XS,S,M,L,XL | Black `#171715`, Bone `#E5DFD3`, Slate `#777A7B` | `FormRibTank.webp` |
| 09 | Fray Denim | `fray-denim` | Bottoms | €175 | m01 | 28,30,32,34,36 | Washed Black `#292927`, Mid Indigo `#45546B`, Dirty Grey `#77756F` | `FrayDenim.webp` |
| 10 | Cutline Jacket | `cutline-jacket` | Outerwear | €245 | m01 | S,M,L,XL | Black `#171715`, Oxblood `#512A2D`, Espresso `#49382F` | `CutlineJacket.webp` |
| 11 | Vesper Tailored Coat | `vesper-tailored-coat` | Outerwear | €310 | f01 | XS,S,M,L | Black `#171715`, Charcoal `#383835`, Camel `#A58B6B` | `VesperTailoredCoat.webp` |
| 12 | Offset Trench | `offset-trench` | Outerwear | €285 | f01 | XS,S,M,L | Stone `#B4AA9B`, Black `#171715`, Olive `#666B50` | `OffsetTrench.webp` |
| 13 | Bias Drape Top | `bias-drape-top` | Tops | €98 | f01 | XS,S,M,L | Black `#171715`, Bone `#E5DFD3`, Oxblood `#512A2D` | `BiasDrapeTop.webp` |
| 14 | Second Skin Mesh Top | `second-skin-mesh-top` | Tops | €72 | f01 | XS,S,M,L | Black `#171715`, Smoke `#898984`, Rust `#A65F43` | `SecondSkinMeshTop.webp` |
| 15 | Silt Maxi Skirt | `silt-maxi-skirt` | Bottoms | €135 | f01 | XS,S,M,L | Black `#171715`, Stone `#B4AA9B`, Deep Olive `#4D5140` | `SiltMaxiSkirt.webp` |
| 16 | Nocturne Column Dress | `nocturne-column-dress` | Dresses | €195 | f01 | XS,S,M,L | Black `#171715`, Oxblood `#512A2D`, Slate `#777A7B` | `NocturneColumnDress.webp` |
| 17 | Folded Corset Top | `folded-corset-top` | Tops | €125 | f02 | XS,S,M,L | Black `#171715`, Bone `#E5DFD3`, Oxide `#7B332D` | `FoldedCorsetTop.webp` |
| 18 | Slashed Knit Dress | `slashed-knit-dress` | Dresses | €185 | f02 | XS,S,M,L | Charcoal `#383835`, Black `#171715`, Plum `#69535F` | `SlashedKnitDress.webp` |
| 19 | Asymmetry Shirt Dress | `asymmetry-shirt-dress` | Dresses | €175 | f02 | XS,S,M,L | White `#E8E5DD`, Black `#171715`, Pale Blue `#AABBC7` | `AsymmetryShirtDress.webp` |
| 20 | Ruched Panel Trousers | `ruched-panel-trousers` | Bottoms | €160 | f02 | XS,S,M,L | Black `#171715`, Charcoal `#383835`, Taupe `#9A8E7C` | `RuchedPanelTrouser.webp` |

Each product also has `description`, `material`, `fit`, and `construction[]` strings in `src/data/products.ts`; they are displayed on PDP specs and used in search/metadata. All variant colorways intentionally point to the same product image because color-specific photography does not exist yet.

### Collections (5 total)

| Slug | Name | Copy | Source image | Product slugs |
| --- | --- | --- | --- | --- |
| `after-hours` | After Hours | Dark layers. Uncompromising silhouettes. | `/images/Collections/AfterHours.webp` | `ruin-bomber`, `static-longsleeve`, `concrete-wide-trouser` |
| `silent-form` | Silent Form | A study in restraint and proportion. | `/images/Collections/SilentForm.webp` | `vesper-tailored-coat`, `nocturne-column-dress` |
| `raw-structure` | Raw Structure | Utility, cut back to its essentials. | `/images/Collections/RawStructure.webp` | `axis-overshirt`, `fray-denim`, `form-rib-tank` |
| `displaced` | Displaced | Unexpected lines and fluid movement. | `/images/Collections/Displaced.webp` | `offset-trench`, `bias-drape-top`, `ruched-panel-trousers` |
| `controlled-chaos` | Controlled Chaos | Sculptural pieces with a sharper point of view. | `/images/Collections/ControlledChaos.webp` | `folded-corset-top`, `slashed-knit-dress` |

To add a product: append a record to `products` with unique numeric string id/unique slug, valid category matching Shop tabs (or update tabs), 4/5 sizes, 3+ variants via `palette`, image under `public/images`, and optionally collection references. To add a collection: append record to `collections` with unique slug, source under `public/images/Collections`, and valid product slugs. No backend/cache invalidation needed.

## 7. Client state and persistence

### Cart — `src/stores/cartStore.ts`

- Zustand store with `persist`.
- Persist key: `offcut-cart`, version `2`, storage `createJSONStorage(() => localStorage)`.
- State: `lines: CartLine[]`.
- Actions:
  - `add(line, quantity = 1)`: validates product, variant, and `product.sizes.includes(size)`. Key = `${productId}:${variantId}:${size}`. If existing quantity already ≥ variant.stock, fails with “The available quantity is already in your bag.” Otherwise computes `accepted = min(sanitized quantity, stock - current)`; updates/creates line; returns `{ ok: true, message? }` with shortage warning if accepted < requested.
  - `remove(key)`: removes line.
  - `setQuantity(key, quantity)`: if quantity ≤ 0 removes the line; else clamps to `1…variant.stock` (integer floor). Missing line becomes no-op.
  - `clear()`: empties lines.
- Persistence hardening:
  - `validLines` filters unknown products/variants/sizes, coerces quantities to integer bounded by stock, regenerates keys.
  - `migrate` runs `validLines` on persisted lines.
  - `partialize` stores only lines; `merge` re-validates persisted lines.
  - Note: cart persistence does not use try/catch around storage itself; browser privacy modes where localStorage throws may break persistence initialization.
- A line's cart key includes size; product page color variant switching uses variant.id and stock from that variant. Adding same product/variant/different size creates separate lines.

### Wishlist — `src/stores/wishlistStore.ts`

- Zustand `persist`, key `offcut-wishlist-v1`, version `1`.
- State: `slugs: string[]`; actions `toggle(slug)`, `has(slug)`, `remove(slug)`.
- Initializes by reading legacy raw key `offcut-wishlist` (JSON string array) inside try/catch, filtering strings that match current product slugs.
- `toggle` ignores unknown product slugs; toggles valid slug off/on.
- `partialize` filters stored slugs to current products; `merge` filters strings, validates against current catalogue, deduplicates with `Set`.
- Wishlist badge count in header is `slugs.length` (valid because store filters).

### Other local state/storage

- `offcut-recently-viewed`: raw localStorage JSON array of slugs, managed directly in `ProductPage` inside try/catch; deduplicated against current slug on each PDP visit, max 8 stored, 4 displayed, filtered against catalogue when read.
- Shop filters/sort/search/load state are ephemeral in React state, reset on reload.
- ProductPage variant/size/qty/modal/notices/added are ephemeral.
- Checkout form fields are uncontrolled and not persisted.
- Newsletter feedback is ephemeral only.
- No cookies, sessionStorage, IndexedDB, server APIs, or service worker.

## 8. Design system, SCSS, and motion conventions

### Fonts and visual tokens

- Fonts loaded from Google Fonts in `index.html`: `DM Sans` (400–800), `DM Mono` (400,500), `Instrument Serif` (400 + italic).
- `:root` tokens:
  - `--ink: #191917` (primary dark)
  - `--paper: #f0eee8` (page background)
  - `--bone: #e5e0d6` (secondary panels; CSS sometimes hard-codes near variants like `#e5e1d8`, `#e2ded5`)
  - `--stone: #aaa69c`
  - `--oxide: #7b332d` (accent: badges, errors, ticker, highlights)
  - `--line: rgba(25,25,23,.18)`
  - `--mono: 'DM Mono', monospace`
  - `--serif: 'Instrument Serif', serif`
- Selection: dark ink background with paper text.
- Image/thumbnail backgrounds commonly `#d7d4cd` / `#d6d2c9`; hero/dark campaign backgrounds `#272725`, `#242422`, `#191917`.
- Typography style: massive tight-tracked DM Sans headlines (`letter-spacing` around `-.07em` to `-.095em`), serif italic words inside headings (`<em>`), tiny uppercase mono labels/eyebrows with letter spacing, understated body copy. Selection/focus ring uses oxide; buttons are mono uppercase, sharply rectangular, with hover slide/accent motions.
- Icons from `lucide-react`; many button/arrow icons are intentionally hidden in some pseudo/child rules for clean text-only button styling.

### `src/styles/main.scss` structure and current effective styling

One global SCSS file, 401 physical lines, but each line can contain many selectors/declarations; it is an iterative concatenation of passes rather than clean component modules. Expect override-order dependence. Major passes/groups in file order:

1. **Base + initial layout**: reset, tokens, announcement, header/nav/search, hero, intro band, sections/grid, cards, campaign, collection tiles, ticker, newsletter, footer, page hero, shop toolbar, filters, PDP layout/gallery/specs, set rows, cart, checkout, about, first responsive rules (≤900, ≤640), reduced motion.
2. **OFFCUT refinement**: announcement marquee classes, header columns, hidden legacy indices, button hover fills, product card typography/swatches, ticker marquee, full-height campaign, collection tile hover, PDP gallery zoom/hint, modal/size guide, set rows, form focus, transition curtain, focus-visible, responsive tweaks, heart pop and variant image swap keyframes, newsletter feedback.
3. **Responsive boundary pass**: overflow clipping, announcement/ticker tracks, button arrow hiding and underline accents, header/motion hover refinements, PDP product-zoom scale rule, form error prominence, filter panel, load-more, wishlist nav, collection story legacy, mobile responsive blocks.
4. **Final motion + mobile chapter pass**: final marquee groups/tracks, desktop product row flex expansion, mobile full-height chapters for home/about/shop, collection story legacy, collection editorial redesign (`collections-redesign`, `collection-edit*`, detail grid, end note), accessibility/focus tweaks.
5. **Image framing correction + v2 reliability**: forces product/gallery/cart/checkout/collection thumbs to `object-fit: contain !important`, centered, `transform: none !important`; image containers `#d7d4cd`; `product-image-wrap`; wishlist heart; gallery main aspect; variant/stock notes; add-button disabled; focus outlines; mobile aspect ratios; `.page-loading`; quieter CSS motion disabling legacy card/ticker hover transforms; home motion will-change; 404 styles; final responsive/reduced-motion rules.

Breakpoints used across the stylesheet: `900px`, `700px`, `640px`, `380px`, plus `min-width: 701px` for desktop product-row expansion and `prefers-reduced-motion: reduce`.

Effective layout outcomes worth knowing before editing:

- Product images in cards, PDP gallery, cart, checkout, collection products, and collection thumbs are contained (complete garment/model visible) on `#d7d4cd`-like backgrounds, not cropped. Later `transform:none!important` rules override earlier hover/zoom transforms, so existing CSS `.product-zoom:hover`, `.gallery-main:hover`, product-card image hover scaling, etc. do **not** visibly zoom in the final cascade.
- On desktop ≥701px, `.products-section` and `.final-picks` product grids become flex rows where hovered/focus-within card expands (`flex: 1.7`) and others shrink, with fixed image row height via `clamp(280px, 32vw, 430px)`.
- On ≤700px, Home's selected/final product rows are horizontal snap-scrollers (`78vw` cards), collection grid is horizontal snap-scroller, Shop becomes full-height stacked product chapters (`min-height: calc(100svh - 104px)` with a 1-column grid), About sections become near-full-screen chapters, and most `page-wrap` paddings narrow to 5%.
- `html, body, #root` clip horizontal overflow; `main/page-wrap/about/collections` have `min-width: 0` protections; header/menu/search responsive layouts need visual testing at 700/640/380 widths.
- Reduced-motion media rules disable animations/transitions, hide tickers, and CSS-only motion; JS motion effects independently check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and skip/cleanup.
- Legacy/dead selectors remain from earlier iterations: `.collection-story*`, `.set-row`/`.sets-list`, `.quick-view`, `.hero-index`, `.product-number`, `.tile-no`, `.size-table`, `.zoom-hint` (hidden), older quick-view/product card keyframes, old announcement/ticker markup classes. They can interact with similarly named current classes; audit computed styles before assuming a selector is active.

### Motion summary

- GSAP is used directly (`gsap`, `gsap/ScrollTrigger`, `gsap/quickTo`, `gsap.context`, `gsap.timeline`, `gsap.fromTo`, `gsap.to`, `gsap.set`); `@gsap/react` is unused.
- ScrollTrigger is registered at module top-level in Home, Shop, Collections, About. Each page uses `gsap.context(..., root)` in `useLayoutEffect` (or effect for Shop/RouteMotion) and reverts/kills on cleanup. Reduced-motion skips JS animations; NotFound also skips initialization entirely, showing final shapes.
- CSS handles ticker/announcement marquees (though current Shell markup does not render marquee track wrappers), heart pop, modal veil/slide, variant image swap, transitions, hover states; JS handles entrances/reveals, route curtain, header entrance, collection hovers, 404 morph/liquid/proximity.
- Future animation changes should respect the established "quiet, deliberate, single-pass" direction: restrained travel distances, clear reduced-motion fallback, no gratuitous scroll-jacking, and no unnecessary new DOM/copy.

## 9. Media and assets

`public/images/` is ~58 MB with 61 files (30 WebP + 30 corresponding PNG masters + `IMAGE-CREDITS.md`). The app references only `.webp` paths except favicon `logo.svg`. PNG masters are unreferenced by the app but committed.

- Top-level pair names (25):
  - 20 product images matching table above: `AxisOvershirt`, `RuinBomber`, `SplitSeamBlazer`, `RawHemHoody`, `ConcreteWideTrouser`, `DriftCargoTrouser`, `StaticLongsleeve`, `FormRibTank`, `FrayDenim`, `CutlineJacket`, `VesperTailoredCoat`, `OffsetTrench`, `BiasDrapeTop`, `SecondSkinMeshTop`, `SiltMaxiSkirt`, `NocturneColumnDress`, `FoldedCorsetTop`, `SlashedKnitDress`, `AsymmetryShirtDress`, `RuchedPanelTrouser`.
  - Editorial: `campaign-offcut.webp` (Home hero + baseline OG image), `CollectionCampaign.webp` (Home campaign), `About_BrandManifesto.webp` (About hero), `OFFCUTpoitnofview.webp` (About image section), `SecondaryCampain.webp` (present in repo, currently unreferenced).
- `public/images/Collections/` (5 pairs): `AfterHours`, `SilentForm`, `RawStructure`, `Displaced`, `ControlledChaos`; referenced dynamically from collection `source`.
- `public/images/IMAGE-CREDITS.md` states campaign/model photography was generated specifically for this experimental portfolio project, is not a photograph of each exact listed garment, and recommends replacing variant image paths with approved product-specific photographs. It also says WebP delivery files were converted from PNG masters preserving framing.
- `public/logo.svg` is a simple inline `<text>` wordmark in Arial/Helvetica, not a custom-outlined logo.

Stale docs warning: both `README.md` and `SITE_AUDIT.md` claim the archive intentionally omits all `/images/` media. That is **no longer true of the repository** — `public/images/` is populated and committed. Other limitations in those docs (demo checkout, generic social links, shared variant images, client-side SEO) still apply.

## 10. Deployment and hosting

- GitHub remote: `origin https://github.com/mahdipaydar007/offcut.git`; default/current branch `main`.
- Vercel is connected to the repo (per user), auto-deploys pushes to `main`. Latest pushed commit is `259489f`. No live URL/aliases are recorded in repo; verify in Vercel dashboard if needed.
- `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

This fixed refresh/404 on deep SPA routes like `/about` by serving `index.html` for unmatched paths; static files still resolve normally before fallback in Vercel. Consequence: arbitrary unknown paths return HTTP 200 with the client-rendered 404 page rather than HTTP 404 unless configured otherwise.
- Any deployment to non-Vercel static hosts needs an equivalent fallback-to-index rule.
- Since routing is `BrowserRouter`, do not switch to hash routing without considering links/assets/SEO; fallback rewrite is the intended solution.
- No server-side rendering/prerender step exists. Social crawlers and requests without JS receive only `index.html`'s baseline title/description/image.

## 11. Known issues, limitations, and caveats

### Commerce / data
- No backend and no real transactions. Checkout is simulated locally; cart is cleared immediately on valid demo submit; no order record, payment, tax, address storage, shipping integration, or server-side price/stock validation.
- Newsletter submission is demo-only; no mailing-list request.
- Stock/price/catalogue are static local TS data; stock never decrements after demo purchase.
- Shop price filter max is 300, so €310 Vesper Tailored Coat cannot appear on `/shop` via UI (`price <= maxPrice`). It appears on Home final picks and Silent Form collection detail.
- Product colorways all show the same product image; explicit UI note explains this. `badge` data is unused; `model` data (`m01/f01/f02`) is unused.
- `ProductsSection` etc do not use `product.badge` or model-specific media; no size measurements beyond `fit` text/size list.
- Cart revalidation drops stale lines only in render, not store automatically; checkout rechecks stock before demo submit.
- Cart/wishlist persistence relies on browser localStorage; only wishlist/recently-viewed reads are wrapped in try/catch, cart persist initialization is not. No storage quota/error UI.
- Recently viewed localStorage is unversioned raw array, express only in PDP; error silently ignored.

### Routing / accessibility / UX
- Invalid product/collection slugs render inline empty states, not the custom `NotFound` page (though Shell title becomes “Page not found — OFFCUT” for unknown slugs because Shell's known check fails).
- `Collections` returns `<main>` inside Shell's `<main>` → duplicate nested main landmarks.
- Size guide modal lacks focus trap, Escape close, background inert/scroll lock, and focus restore; backdrop click closes. Search panel lacks full focus management/route-change live announcements.
- Several icon-only controls have aria-labels; nav has id/aria-controls/expanded; focus-visible styles exist. Still audit keyboard order/mobile menu focus and modal behavior when touching accessibility.
- Some legacy CSS rules are overridden or dead; product zoom/hover transforms mostly disabled by final `!important` contain/framing rules. Test computed styles rather than assuming earlier rules apply.
- Responsive styling has many breakpoint-specific overrides; no automated visual regression. Changes should be checked at ≥900, 701–900, ≤700, ≤640, ≤380, and with reduced motion.
- `index.html` declares Google Fonts via external link and preconnect; offline/blocked-font environments fall back to sans-serif/serif system defaults.
- `autoFocus` is used on the search input. The newsletter input has a `<label htmlFor="newsletter-email">`; checkout labels wrap their inputs (so no `htmlFor` is needed).

### SEO
- Titles/descriptions/OG title/description are updated client-side only; baseline `og:image` remains `/images/campaign-offcut.webp` for all routes. No canonical URLs, robots/sitemap, product structured data, server-rendered HTML, or verified production domain in code.
- Rewrites make missing paths HTTP 200. If real SEO/404 semantics matter, add prerender/SSR or host-level routing.

### Docs / dependency hygiene
- `README.md` and `SITE_AUDIT.md` contain stale claims that media files are absent and `SITE_AUDIT.md` records an older validation failure that predates successful later builds. Treat this `AGENTS.md` and actual files/commands as current.
- `@gsap/react` dependency unused; Sass/React Query etc no extra unused packages beyond that noted. No lint/test dependency.
- 58 MB of PNG masters are committed though only WebP is referenced; consider optimizing/unreferencing after confirming no design need, but do not delete media without product approval.
- No secrets are present in repo; git author email in history is `mahdipaydar2007@gmail.com`. Do not add real customer data, credentials, or payment info to this demo. If `.env*` is introduced, keep secrets out of git and document required variables.

## 12. How to safely work on this repo

1. Read this file; for exact UI copy/styles inspect only the relevant page plus the effective sections of `src/styles/main.scss` (remember override order).
2. Preserve the brand/design intent: same palette/type/spacing, restrained motion, and avoid gratuitous decorative elements/dots/guide text/add-on copy when working on editorial pages (this constraint came directly from the 404 brief and fits the established site).
3. For catalogue changes, edit `src/data/products.ts` and ensure referenced WebPs exist under `public/images/`; verify Shop/PDP/collections/home slices. Watch the €300 filter if prices exceed it.
4. For cart/wishlist logic changes, test add/update/remove/stock bounds, invalid persisted entries, localStorage across reload, badge counts, and checkout stock revalidation.
5. For animation changes, gate on reduced motion, clean up GSAP contexts/timelines/listeners/rAF, and avoid scroll traps. The 404 is special: `useLayoutEffect`, `gsap.context`, per-digit SVG filters, proximity `quickTo` stroke widths, touch ignored, cleanup kills tweens.
6. Run `npm run typecheck && npm run build`; then `npm run dev` / `npm run preview` and manually verify affected routes on desktop and mobile viewports, both normal and reduced motion. There is no test command to run.
7. Keep `AGENTS.md` up to date when adding routes, dependencies, scripts, data stores, deployment rules, or major work history.
8. Only commit/push when the user explicitly asks. Pushing to `main` triggers Vercel redeploy if the integration is active.

## 13. Work history and session telemetry

### Git commit history (all commits as of snapshot)

| Commit | Date (UTC+03:30) | Message | Stats / summary |
| --- | --- | --- | --- |
| `74f0e5c8021bfdfb269ccd591281770ab79deef1` | 2026-12-16 21:41:36 | `Uploading the project` | Initial commit: 90 files, 3,667 insertions. Includes app source, configs, README/LICENSE, package-lock, all public images, initial SCSS/stores/pages. |
| `050b6235ec8ca824bf3dd1559d0a6adfed5a1f18` | 2026-12-18 17:32:04 | `SEO update and optimizations + few animation fixes and features` | 6 files changed, 126 insertions(+), 238 deletions(-): README rewritten, `SITE_AUDIT.md` added, `typecheck` script added, Shell route-aware metadata/ARIA/Escape dismissal/search live region + mobile nav semantics, ProductPage duplicate metadata removed, wishlist hardening (ignore unknown slugs + dedupe/filter persisted slugs). |
| `259489fa67a130549e6417211db8fd9eae965f26` | 2026-12-18 23:56:21 | `Add liquid animated 404 page and Vercel SPA rewrite` | 5 files changed, 336 insertions(+), 6 deletions(-): added `vercel.json`, `src/pages/NotFound.tsx`; modified App route, Shell metadata/trailing-slash handling, SCSS 404 styles. Pushed to `origin/main` during session. |

Prompts, token counts, and elapsed times for commits `74f0e5c` and `050b623` are **not recorded** in the available OpenCode session database for this project; they predate the recorded session, so these metrics are unavailable and should not be invented.

### OpenCode session summary (recorded session)

- Session id: `ses_d755c43dfffeXLmMqiS1WDgugx`
- Title stored by OpenCode: `OFFCUT 404 page and vercel but fix`
- Project directory: `/home/fl3xr/Documents/dev/projects/offcut`
- Agent: `build`; model/provider: `deepseek-v4.1-flash-free` via `opencode`; cost recorded: `$0.0` (free model).
- Telemetry source: local SQLite DB at `/home/fl3xr/.local/share/opencode/opencode.db` (read-only inspection on 2026-12-19). Session metrics below are a snapshot at local time **2026-12-19 00:02:32 +0330**, while this documentation task was still in progress; final tokens/time for the current turn are not included.
- Snapshot totals: input `401,537` tokens; output `25,501`; reasoning `69,979`; cache read `8,253,568`; cache write `0`; total including cache read `8,750,585` tokens. (Input/output/reasoning exclude cache reads; per-message `total` includes cache read.)
- Wall-clock span from first prompt to snapshot: **1 h 00 min 36 s** (23:01:56 Dec 18 → 00:02:32 Dec 19).
- Sum of in-turn active durations across turns below: **40 min 29.1 s** (excludes gaps between turns and the unfinished remainder of the current doc task). Two early duplicate/empty turns had no assistant output (`T5`) or automated summary prompt (`T9`).

#### Per-turn prompts and metrics

Token columns: **In** = input, **Out** = output, **Reas** = reasoning, **Cache** = cache read. `Cache write` was 0 for every turn.

| # | Start (Dec 18, +0330) | Turn duration | In | Out | Reas | Cache | Result / notes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 23:01:56 | 19.2 s | 42,990 | 553 | 903 | 32,128 | Initial vague React Router bug report; exploration began, no code commit from this turn. |
| 2 | 23:03:48 | 11.3 s | 20,468 | 175 | 711 | 46,848 | Diagnosed Vercel SPA refresh 404; cell planned `vercel.json` fallback rewrite. |
| 3 | 23:08:43 | 218.9 s | 35,297 | 4,066 | 15,194 | 725,760 | Designed initial branded 404 (GSAP entrance/pointer motion, existing palette/type/spacing, no Three.js). |
| 4 | 23:20:14 | 1256.4 s | 43,634 | 13,016 | 34,327 | 4,400,640 | Rebuilt numbers as SVG paths; added path morph/draw, zero breathing, proximity stroke interaction; fixed top joins at `(180,30)` / `(700,30)`. |
| 5 | 23:44:37 | 79.7 s | 0 | 0 | 0 | 0 | Duplicate liquid-effect prompt; no assistant tokens/output recorded (empty/aborted). |
| 6 | 23:46:00 | 422.2 s | 8,610 | 3,026 | 10,076 | 1,236,736 | Added per-digit liquid SVG filter (turbulence/displacement/blur/goo/composite) and displacement yoyo animation; no Three.js added. |
| 7 | 23:54:50 | 153.2 s | 1,721 | 321 | 181 | 809,984 | Committed all current work as `259489f` and pushed `main` to origin so Vercel updates. |
| 8 | 23:58:04 | 74.7 s | 6,087 | 382 | 1,469 | 326,400 | Current request: write complete `AGENTS.md` with full architecture/tree/history/detail (this file). Tools started gathering project info. |
| 9 | 23:59:18 | 19.5 s | 96,807 | 1,065 | 545 | 0 | Automated/continuation turn with empty extracted user text; produced prior “What did we do so far?” summary context. |
| 10 | 23:59:38 | 174.0 s | 145,923 | 2,897 | 6,573 | 675,072 | User continuation “Continue if you have next steps…”; resumed full project inspection for this handbook. |
| **Sum** | | **2429.1 s ≈ 40m29.1s** | **401,537** | **25,501** | **69,979** | **8,253,568** | Includes work through snapshot 00:02:32; current file writing/final response not yet included. |

#### Exact user prompts from the recorded session

Verbatim, preserving typos/capitalization:

1. **T1:** “There is a bug with React Router I suppose that needs a fix.”
2. **T2:** “The bug is when ever I go between pages in the deployed version which is deployed using vercel, when I switch between pages using navbar links for example I go to the /about page or I click the manifesto link the page loads but when I referesh the page I face a 404 not found error”
3. **T3:** “now i want you to design a 404 page using the same design of the website, use the same color schema, the same pattern, the same spacing, the same typo and the same overall concept, use gsap and three.js(if needed not necessarily forcing you to use three.js for this page) to give the page a trend and well animated look (as it is a one section page and there is no scroll trigger you can add a mouse trigger using gsap), make it matched with the current website, AVOID: 1. dots for seperation, 2. guide texts or numbering the section, 3. add-on or not optimized and not necessary texts, 4. every detail and every aspect of the page needs a reason if there is no reason there is no need for that element to exist”
4. **T4:** “quick fixes: in the 404 page limit the range of interactivity so the 404 interacts when the mouse cursor is actually close, use svgs instead of text for the numbers(4s and 0) to give you a range of animations and morphing, then I want you to make a cutsome line morphing animation with ease in and ease out, you can add effects to it, and for the interactivity I want the weight off the specific range and area of the cursor is on, higher; and what I mean by that is for example if I go near or hover the first 4 svg the others should remain same or shrink a little the weight of the lines near the cursor of the first 4 or the lines near the cursor over all, increase. (that interaction and animation was an idea if it can come any better or there is another thing that is more fitting with the design do it) ”
5. **T5:** “now add a smooth liquid effect to the svgs so they would not look seperated but they would be treated as an all in one shape, add a liquify effect and attach the pieces of each number together you are allowed to use three.js and 3Dsvg too if needed” (duplicate/no assistant output recorded)
6. **T6:** “now add a smooth liquid effect to the svgs so they would not look seperated but they would be treated as an all in one shape, add a liquify effect and attach the pieces of each number together you are allowed to use three.js and 3Dsvg too if needed”
7. **T7:** “push and sync the current version to github so the repo will be updated and vercell would be updated automatically”
8. **T8 (current task):** “write a complete agent.md file not just to tell what you have done so far, I want you to put in every detail of the project so the next agent or next time there is no need the agent to go over the files and project tree and history to learn it, so I want everything such as architect, structure, tree and how everything is working, and even the history and the previous jobs done with detail, like what was the prompt, how many tokens it used and how much time it consumed”
9. **T9:** `<empty / automated continuation>` (OpenCode continuation turn that emitted the prior handoff summary).
10. **T10:** “Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.”

### Future logging convention

When completing a new job, append a short entry here (or update this section) containing: date/time, user prompt gist, model/agent, token totals if available from OpenCode telemetry, wall/active time, files changed, verification run, commit/push hash, and deployment note. If telemetry is unavailable, explicitly write “not recorded” rather than estimating. Keep prior entries intact; this section is the project memory so the next agent does not need to rediscover history.
