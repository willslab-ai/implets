<p align="center">
  <a href="https://willslab.ai/botlings/">
    <img src="./docs/assets/hero-cast.svg" alt="Botlings — 3D SVG avatar cast" width="100%" />
  </a>
</p>

<h1 align="center">Botlings</h1>

<p align="center">
  <strong>Universal, framework-agnostic 3D SVG avatars — zero WebGL, zero canvas, ~21 kB gzipped core.</strong>
</p>

<p align="center">
  <a href="https://willslab.ai/botlings/"><strong>Launch Botlings Studio ↗</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.npmjs.com/package/@botlings/core">npm <code>@botlings/core</code></a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.npmjs.com/package/@botlings/react"><code>@botlings/react</code></a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.npmjs.com/package/@botlings/web-component"><code>@botlings/web-component</code></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.1.0-2563eb?style=flat-square" alt="v0.1.0" />
  <img src="https://img.shields.io/badge/core-~21_kB_gzip-0e1420?style=flat-square&labelColor=1e293b" alt="~21 kB gzipped" />
  <img src="https://img.shields.io/badge/WebGL-0-0e1420?style=flat-square&labelColor=1e293b" alt="Zero WebGL" />
  <img src="https://img.shields.io/badge/license-MIT-0e1420?style=flat-square&labelColor=1e293b" alt="MIT License" />
</p>

---

**Botlings** gives any website, software app, open-source AI interface, or README a tactile 3D character with real spherical eye-tracking, blinking, moods, and shareable DNA strings — rendered entirely as crisp, self-contained SVG (12 body shapes + 40 accessories included).

Built by **Will Cunningham** ([WillsLab.ai](https://willslab.ai)).

---

## Live Moods & Reactions

Switch expressions with a single prop (`idle`, `happy`, `think`, `work`, `sleepy`, `alert`, or `shy`) — with live pointer tracking and natural blinks out of the box.

<p align="center">
  <img src="./docs/assets/moods-showcase.svg" alt="Botlings mood states: Idle, Happy, Thinking, Working, Sleepy" width="100%" />
</p>

## Where Botlings Can Live

| Use Case | How | Why It Fits |
|---|---|---|
| **Websites & Web Apps** | `<Botling />` or `<botling-face>` | Eye-tracking mascot for portfolios, onboarding cards, help buttons, or empty states |
| **Custom & Open-Source AI UIs** | React / Web Component + `mood` prop | Give custom chatbots, dashboards, or open-source UIs live `Thinking`, `Working`, and `Happy` states |
| **GitHub READMEs, Docs & Slides** | Download SVG from [Botlings Studio](https://willslab.ai/botlings/) | Crisp ~8 kB standalone vector graphic that scales infinitely |
| **Discord, Slack, X & Profiles** | Download 512×512 PNG from [Botlings Studio](https://willslab.ai/botlings/) | Clean transparent avatar anywhere that only accepts static images |

---

## Quick Start

### React

```bash
npm install @botlings/react
```

```tsx
import { Botling, BotlingStudio } from '@botlings/react'
import '@botlings/react/studio.css' // Required only when embedding <BotlingStudio />

export function Mascot() {
  return (
    <Botling
      dna="v1:squircle:gloss:es=round,t=quiff,tc=ink,g=shades,gc=ink,c=2563eb"
      mood="work"
      size={64}
    />
  )
}
```

### Plain HTML / Vue / Svelte / Any Web Page (`<botling-face>`)

Drop the self-contained standalone bundle into any HTML page — no build step required:

```html
<script type="module" src="https://unpkg.com/@botlings/web-component@0.1.0/dist/standalone.js"></script>
<botling-face
  dna="v1:pebble:clay:es=round,t=bow-hair,tc=espresso,g=cat,gc=rose,n=pearls,f=earrings,c=8b5cf6"
  mood="idle"
  size="64"
></botling-face>
```

Or install `@botlings/web-component` via npm to share the `@botlings/core` accessory pack registry with your bundler.

### Pure TypeScript / SSR (Zero Dependencies)

```bash
npm install @botlings/core
```

```ts
import { botlingFromSeed, renderBotlingSvg } from '@botlings/core'

const config = botlingFromSeed('my-project-bot')
const svg = renderBotlingSvg(config, { size: 128 })
```

### Lazy-Loaded Accessory Packs (0 Bytes in Core)

```ts
import { registerPack } from '@botlings/core'

registerPack({
  id: 'holidays',
  name: 'Holidays',
  items: [/* { id, slot, label, draw(anchors, palette, acc) } */]
})
// DNA strings like `t=@holidays/santa` now render seamlessly.
```

*Security note:* DNA strings, config objects, and render options are strictly validated/whitelisted by `@botlings/core`. Accessory pack `draw()` callbacks return SVG markup and are treated as trusted executable code installed by the host application.

---

## Monorepo Packages

| Package | Description |
|---|---|
| `packages/core` (`@botlings/core`) | Zero-dependency 3D geometry, WCAG shading palettes, spherical eye projection, gaze physics, versioned DNA codec, SVG renderer, pack registry |
| `packages/react` (`@botlings/react`) | `<Botling />` animated avatar (`lookAt`, `shy`, `exploded`, 3D lighting) and `<BotlingStudio />` drop-in customizer |
| `packages/web-component` (`@botlings/web-component`) | Zero-framework `<botling-face>` custom element (`@botlings/web-component` + standalone bundle) |
| `apps/playground` | Interactive studio & showcase deployed at [willslab.ai/botlings](https://willslab.ai/botlings/) |

## Development

```bash
npm install
npm run dev        # Start interactive studio locally
npm test           # Run Vitest suite
npm run typecheck  # Type-check all workspaces
npm run build      # Build all packages + studio
npm run check:size # Verify core gzip bundle budget (<= 22 kB)
```
