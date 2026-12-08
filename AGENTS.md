# Botlings — Agent Development Guide

This repository owns **`Botlings`** (`github.com/willslab-ai/botlings` · `https://willslab.ai/botlings/`) — a universal, framework-agnostic 3D SVG bot avatar engine, `<BotlingStudio />` customizer, `<botling-face>` Web Component, lazy-loaded accessory pack registry, and interactive browser playground by **Will Cunningham** (**WillsLab**).

## Non-Negotiable Principles

1. **100% Framework-Agnostic Core:** `packages/core` must have **zero** runtime dependencies (no React, no DOM requirement for `renderBotlingSvg`, no host-app coupling).
2. **Strict Size Budget:** Keep `@botlings/core` lean (`≤ 25 kB` gzipped hard budget for the full base catalog of 12 bodies + 40 base accessories + gaze physics + pack registry; enforce via `npm run check:size`). Optional themed accessories belong in lazy-loaded `@pack/item` packs, adding **0 bytes** to core.
3. **Zero Host-App Chrome in `<BotlingStudio />`:** Keep the studio pure and standalone (no legacy style switchers, host-specific upload tabs, or host dialog wrappers).
4. **Durable, Safe Inputs (`v1:` DNA & Render Options):** Treat DNA strings, config objects, moods, and render options as untrusted input — strictly whitelist/sanitize all tokens, hex values, pack IDs, numeric bounds, and attributes; never interpolate raw user strings into SVG markup. Pack `draw()` callbacks are trusted executable host extensions.
5. **Honest Attribution & Privacy:** Never expose private data, credentials, personal emails, or internal paths. Credit work under **Will Cunningham / WillsLab** and describe development as **agentic coding / agentic collaboration**.

## Workspace Layout

- `packages/core` (`@botlings/core`) — Geometry, WCAG shading palettes, gaze physics, SVG renderer, versioned DNA codec, pack registry, animation runtime.
- `packages/react` (`@botlings/react`) — `<Botling />` (with `lookAt`, `shy`, `exploded`, and lighting props), `<BotlingStudio />`.
- `packages/web-component` (`@botlings/web-component`) — Zero-framework `<botling-face>` custom element (shared-core npm entry + standalone CDN bundle).
- `apps/playground` — Hosted interactive studio + demos (`willslab.ai/botlings/`). Deployment: after CI passes on `main`, `.github/workflows/sync-site.yml` rebuilds it for `/botlings/` (`scripts/sync-site.mjs`) and opens or refreshes one sync PR in the host site repo; merging that PR deploys it. The live build commit is at `/botlings/build.json`.
- `packages/botport` (`@botlings/botport`) — Botport booklet, share card, save adapters and playground Studio integration. Follow [`docs/BOTPORT.md`](docs/BOTPORT.md) with the comps in `docs/comps/botport/`.

## Verification Gates

Run from repo root before committing:
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run check:size`
- `npm run check:botport-consumer`
- `npm run test:e2e` (install the Playwright Chromium and WebKit engines first)
