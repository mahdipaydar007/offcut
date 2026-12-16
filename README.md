# OFFCUT®
### Independent Contemporary Fashion

<p align="center">
  <strong>Clothing shaped by form, material, and intention.</strong>
</p>

<p align="center">
  <a href="https://offcut-smoky.vercel.app/">Live Demo</a>
  ·
  <a href="#features">Features</a>
  ·
  <a href="#technology">Technology</a>
  ·
  <a href="#getting-started">Getting Started</a>
</p>

---

## Overview

**OFFCUT** is an independent contemporary fashion label and e-commerce experience built around experimental silhouettes, considered construction, and understated visual expression.

The project explores the intersection of fashion, editorial art direction, and modern web development. Its visual identity draws from brutalist architecture, industrial environments, muted colour palettes, and sculptural garment forms.

Rather than presenting products through conventional retail layouts, OFFCUT approaches online shopping as an editorial experience: restrained typography, deliberate negative space, cinematic imagery, and purposeful motion.

The result is a digital storefront designed to feel like an extension of the brand itself.

## Preview

**Live website:** [offcut-smoky.vercel.app](https://offcut-smoky.vercel.app/)

## Brand Direction

OFFCUT's visual language is built around a few central ideas:

- **Minimalism:** Restrained layouts, typography, and visual elements.
- **Experimentation:** Oversized proportions, unconventional silhouettes, and architectural construction.
- **Materiality:** An emphasis on fabric texture, weight, folds, and garment details.
- **Editorial expression:** Fashion imagery treated as visual storytelling rather than conventional advertising.
- **Intentional interaction:** Motion and transitions that support the experience instead of distracting from it.

### Visual Identity

| Element | Direction |
|---|---|
| Aesthetic | Experimental contemporary fashion |
| Colour palette | Charcoal, black, stone, muted brown, off-white |
| Typography | Minimal, editorial, high-contrast hierarchy |
| Photography | Cinematic, architectural, fashion-led |
| Layout | Spacious, asymmetrical, editorial |
| Motion | Smooth, deliberate, scroll-driven interactions |

## Features

### Shopping Experience

- Product catalogue with dedicated product pages.
- Product search, filtering, and sorting.
- Product colour and size selection.
- Curated collections and outfit combinations.
- Persistent shopping cart.
- Responsive layouts for desktop and mobile.
- Dedicated brand and manifesto content.
- Demo checkout experience.

### Product Catalogue

The catalogue is organized around contemporary wardrobe essentials and experimental statement pieces.

**20 products across four categories:**

- Outerwear
- Tops
- Bottoms
- Dresses

The collection includes pieces such as the Axis Overshirt, Split Seam Blazer, Concrete Wide Trouser, Bias Drape Top, and Nocturne Column Dress.

The product system also supports multiple colourways, with three recurring model identities used throughout the visual direction.

### Motion & Interaction

Animation is treated as part of the visual identity.

The project uses GSAP to create refined interface transitions and scroll-based motion, with an emphasis on maintaining a smooth and coherent browsing experience.

## Technology

OFFCUT is built with a modern frontend stack.

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| TypeScript | Type safety and maintainable application logic |
| Vite | Development server and build tooling |
| Sass / SCSS | Styling and design system |
| GSAP | Animation and motion |
| ScrollTrigger | Scroll-based animation |
| Flip | Layout transition animations |
| React Router | Client-side navigation |
| Zustand | Application state management |
| Lucide | Interface icons |
| LocalStorage | Persistent client-side cart data |

## Project Structure

The application follows a modular structure that separates pages, reusable components, data, assets, and styling.

```text
offcut-store/
│
├── public/
│   └── assets/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── product/
│   │   └── ui/
│   │
│   ├── data/
│   │   └── products.ts
│   │
│   ├── pages/
│   │   ├── Home/
│   │   ├── Shop/
│   │   ├── Product/
│   │   ├── Collections/
│   │   ├── About/
│   │   ├── Cart/
│   │   ├── Checkout/
│   │   └── NotFound/
│   │
│   ├── store/
│   │
│   ├── styles/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

*The structure above describes the intended architectural organization; individual filenames and folders may differ in the current implementation.*

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone <repository-url>
```

Navigate into the project directory:

```bash
cd offcut-store
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

## Design & Development Philosophy

OFFCUT was developed as an independent portfolio project to explore the relationship between visual design and frontend engineering.

The goal was not simply to create a functional storefront, but to build a cohesive digital experience where the interface, product presentation, typography, and motion all contribute to a recognizable identity.

The project focuses on:

- Translating a visual brand direction into a functional interface.
- Building reusable and maintainable React components.
- Organizing product information through structured data.
- Managing application state across shopping interactions.
- Integrating animation without compromising usability.
- Creating responsive layouts for different screen sizes.

## Current Limitations

OFFCUT is a portfolio and demonstration project, not a production-ready commercial store.

- Checkout is simulated. No real payment processing is connected.
- Product photography is generated for the visual concept and may not represent physical garments.
- Product and colourway imagery may not yet have fully consistent photography across every variant.
- The application currently relies on local client-side data and persistence rather than a production commerce backend.

## Future Development

Potential areas for further development include:

- Consistent product photography across every colourway.
- Backend integration and persistent product management.
- Custom administration dashboard.
- Authentication and customer accounts.
- Real payment processing.
- Inventory and order management.
- Performance and accessibility improvements.

## Project Status

**Independent portfolio project · E-commerce concept**

Designed and developed as an exploration of contemporary fashion branding, editorial web design, and modern frontend development.

---

<p align="center">
  <strong>OFFCUT®</strong>
  <br />
  <sub>Less, but with intention.</sub>
</p>
## Updated storefront build

The updated project uses WebP image assets in `public/images` to reduce image transfer size. Run `npm install` and `npm run dev` for local development. Use `npm run build` to regenerate the production `dist` folder. See `SITE_AUDIT.md` for the implemented fixes, feature updates, validation results and remaining backend requirements.

## Homepage motion update

The homepage uses GSAP + ScrollTrigger for the hero entrance, editorial statement, product-card reveals, campaign transition, collection tiles, and newsletter entrance. Motion is reduced automatically when the operating system requests reduced motion.

After extracting the archive, run:

```bash
npm ci
npm run dev
```

To regenerate the production bundle:

```bash
npm run build
```
