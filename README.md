# NEXTECH — Premium Consumer Electronics E-Commerce Demo (BSES-DEMO-04)

**NEXTECH** is a high-craft, frontend-only consumer electronics e-commerce demonstration engineered by **BSES — Benchalh Solution E-commerce System** for the Moroccan market (**MAD** currency, **French / Arabic RTL / English**).

> **Demo Disclaimer:** NEXTECH is an interactive client-side demonstration (`BSES-DEMO-04`). It does not process real payments, send emails, or connect to a production backend. All storefront and admin mutations are persisted locally in your browser's `localStorage` and can be reset anytime.

---

## Key Features
- **Trilingual & True RTL**: French (`/fr`, default), Arabic (`/ar`, full RTL with logical CSS), and English (`/en`), powered by `next-intl`.
- **50-Product Electronics Catalog**: 10 categories (Smartphones, Laptops, Tablets, Headphones, Smartwatches, Gaming, Monitors, Storage, Chargers, Accessories) with unique local 800×800 `.webp` assets.
- **Advanced Search, Filtering & Sorting**: Search, category, brand, MAD budget slider, stock/promo toggles, category-specific technical spec filters, grid/list view, URL sync.
- **Product Detail**: Gallery with zoom, variant selector (storage/RAM/color/SKU), live stock validation, spec tables, delivery info, related & bundle recommendations.
- **Side-by-Side Technical Comparison**: Compare up to 4 devices with automatic difference highlighting and cross-category notice.
- **Shopping Cart, Wishlist & Moroccan Checkout Simulation**: Deterministic MAD totals, promo codes (`NEXTECH10`, `AUDIO300`, `PRO500`), Cash on Delivery & simulated online payment without card input, local order tracking.
- **Live Admin Demo (`/fr/admin-demo`)**: Light/dark interface, Recharts analytics from local state, full product CRUD, inventory updates, order status updates, promotions management, CSV export, and factory reset.
- **Design System Showcase (`/fr/design-system`)**: Complete color, typography, and surface token documentation.

---

## Tech Stack
- **Framework**: Next.js 16 (App Router, `output: "standalone"`), React 19, TypeScript (strict)
- **Styling**: Tailwind CSS v4, custom CSS design tokens (`src/styles/tokens.css`)
- **State & Forms**: Zustand (persisted `localStorage`), React Hook Form + Zod
- **i18n & Charts**: `next-intl`, Recharts, Lucide Icons
- **Testing & Quality**: Vitest, Playwright, `@axe-core/playwright`, ESLint, custom Node/Sharp audit scripts
- **Deployment**: Multi-stage Docker (`localhost:3104 -> 3000`) & Vercel-ready native Next.js

---

## Local Development

```bash
npm install
npm run audit:all
npm run dev
```

Open [http://localhost:3000/fr](http://localhost:3000/fr).

## Docker Deployment (Port 3104)

```bash
docker compose up --build -d
docker compose ps
docker compose logs --tail=100
```

Application is served at [http://localhost:3104](http://localhost:3104).

## Quality & Testing Commands

```bash
npm run audit:all    # Catalog, image hashes/dimensions, and FR/AR/EN key parity
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint
npm run test         # Vitest unit tests
npm run build        # Next.js production build
npm run test:e2e     # Playwright E2E + axe-core accessibility + mobile 320px/375px
```

## Vercel Deployment
1. Import `https://github.com/Ayman-Benchalh/bses-nextech-demo` in Vercel.
2. Framework Preset: **Next.js** (no Docker required on Vercel).
3. No secret environment variables are required. Optional: `NEXT_PUBLIC_BSES_WHATSAPP_URL`.

## BSES Commercial Contact
- **Organization**: BSES — Benchalh Solution E-commerce System
- **Email**: [Bses47113@gmail.com](mailto:Bses47113@gmail.com)
- **Repository**: [https://github.com/Ayman-Benchalh/bses-nextech-demo](https://github.com/Ayman-Benchalh/bses-nextech-demo)
