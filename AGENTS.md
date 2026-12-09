# AGENTS.md — NEXTECH (BSES-DEMO-04)

## Project Overview
NEXTECH is a frontend-only consumer electronics e-commerce demonstration for the Moroccan market (MAD currency, FR/AR/EN with native Arabic RTL), built by BSES — Benchalh Solution E-commerce System.

## Useful Commands
- `npm run dev` — Start Next.js development server
- `npm run build` — Production standalone Next.js build
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright E2E + axe-core accessibility tests
- `npm run audit:all` — Run catalog, image hash/dimension, and i18n key parity audits
- `docker compose up --build -d` — Build and start container on `http://localhost:3104`

## Architecture & Conventions
- **Routing & i18n**: `next-intl` App Router with `[locale]` segment (`fr` default, `ar` RTL, `en`).
- **State**: `src/store/useNextechStore.ts` (Zustand + schema-versioned `localStorage` persistence). Both storefront and `/[locale]/admin-demo` share this single source of truth.
- **Catalog**: `src/data/categories.ts`, `src/data/products-part1.ts`, `src/data/products-part2.ts`, `src/data/seed.ts` (50 products across 10 categories).
- **Assets**: Local optimized `.webp` files in `public/images/products/` and `public/images/hero/`, audited via `scripts/audit-images.mjs`.
- **Security**: No real backend, no credentials, no real payment processing. Checkout & Admin Demo are client-side simulations.
