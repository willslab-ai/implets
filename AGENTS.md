# Implets — Agent Development Guide

This repository owns **`Implets`** (`github.com/willslab-ai/implets` · `https://willslab.ai/implets/`) — a universal, framework-agnostic 3D SVG bot avatar engine, `<ImpletStudio />` customizer, `<implet-face>` Web Component, lazy-loaded accessory pack registry, and interactive browser playground by **Will Cunningham** (**WillsLab**).

## Non-Negotiable Principles

1. **100% Framework-Agnostic Core:** `packages/core` must have **zero** runtime dependencies (no React, no DOM requirement for `renderImpletSvg`, no host-app coupling).
2. **Strict Size Budget:** Keep `@implets/core` lean (`≤ 25 kB` gzipped hard budget for the full base catalog of 12 bodies + 40 base accessories + gaze physics + pack registry; enforce via `npm run check:size`). Optional themed accessories belong in lazy-loaded `@pack/item` packs, adding **0 bytes** to core.
3. **Zero Host-App Chrome in `<ImpletStudio />`:** Keep the studio pure and standalone (no legacy style switchers, host-specific upload tabs, or host dialog wrappers).
4. **Durable, Safe Inputs (`v1:` DNA & Render Options):** Treat DNA strings, config objects, moods, and render options as untrusted input — strictly whitelist/sanitize all tokens, hex values, pack IDs, numeric bounds, and attributes; never interpolate raw user strings into SVG markup. Pack `draw()` callbacks are trusted executable host extensions.
5. **Honest Attribution & Privacy:** Never expose private data, credentials, personal emails, or internal paths. Credit work under **Will Cunningham / WillsLab** and describe development as **agentic coding / agentic collaboration**.

## Workspace Layout

- `packages/core` (`@implets/core`) — Geometry, WCAG shading palettes, gaze physics, SVG renderer, versioned DNA codec, pack registry, animation runtime.
- `packages/react` (`@implets/react`) — `<Implet />` (with `lookAt`, `shy`, `exploded`, and lighting props), `<ImpletStudio />`.
- `packages/web-component` (`@implets/web-component`) — Zero-framework `<implet-face>` custom element (shared-core npm entry + standalone CDN bundle).
- `apps/playground` — Hosted interactive studio + demos (`willslab.ai/implets/`). Deployment: after CI passes on `main`, `.github/workflows/sync-site.yml` rebuilds it for `/implets/` (`scripts/sync-site.mjs`) and opens or refreshes one sync PR in the host site repo; merging that PR deploys it. The live build commit is at `/implets/build.json`.
- `packages/passport` (`@implets/passport`) — Implet Passport booklet, share card, save adapters and playground Studio integration. Follow [`docs/PASSPORT.md`](docs/PASSPORT.md) with the comps in `docs/comps/passport/`.

## Verification Gates

Run from repo root before committing:
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run check:size`
- `npm run check:passport-consumer`
- `npm run test:e2e` (install the Playwright Chromium and WebKit engines first)
