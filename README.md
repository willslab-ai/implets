# Botlings

**Universal, framework-agnostic 3D SVG bot avatars — zero WebGL, zero canvas, ~21 kB gzipped core (12 bodies + 40 accessories included).**

Built through agentic collaboration by **Will Cunningham** ([WillsLab](https://willslab.ai)).

- **Live Playground:** [botlings.willslab.ai](https://botlings.willslab.ai)
- **License:** MIT
- **Works everywhere:** React (`<Botling />`, `<BotlingStudio />`), zero-framework Web Component (`<botling-face>`), or pure TypeScript/SSR (`renderBotlingSvg()`).

---

## Quick Start

### React

```bash
npm install @botlings/react
```

```tsx
import { Botling, BotlingStudio } from '@botlings/react'
import '@botlings/react/studio.css' // Required only when using <BotlingStudio />

export function AgentAvatar() {
  return (
    <Botling
      dna="v1:pebble:clay:es=round,t=bow-hair,tc=espresso,g=cat,gc=rose,n=pearls,f=earrings,c=8b5cf6"
      mood="work"
      size={48}
    />
  )
}
```

### Plain HTML / Vue / Svelte / Gradio (`<botling-face>`)

Use the self-contained standalone bundle via CDN:

```html
<script type="module" src="https://unpkg.com/@botlings/web-component@0.1.0/dist/standalone.js"></script>
<botling-face
  dna="v1:pebble:clay:t=quiff,tc=espresso,g=shades,f=sideburns,c=8b5cf6"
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

const config = botlingFromSeed('my-research-agent')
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
// Now DNA strings like `t=@holidays/santa` render seamlessly!
```

*Security note:* DNA strings, config objects, and render options are strictly validated/whitelisted by `@botlings/core`. Accessory pack `draw()` callbacks return SVG markup and are treated as trusted executable code installed by the host application.

---

## Monorepo Packages

| Package | Description |
|---|---|
| `packages/core` (`@botlings/core`) | Zero-dependency 3D geometry, WCAG shading palettes, spherical eye projection, gaze physics, versioned DNA codec, SVG renderer, pack registry |
| `packages/react` (`@botlings/react`) | `<Botling />` animated avatar (with `lookAt`, `shy`, `exploded`, and 3D lighting props) and `<BotlingStudio />` drop-in customizer |
| `packages/web-component` (`@botlings/web-component`) | Zero-framework `<botling-face>` custom element (`@botlings/web-component` + self-contained `@botlings/web-component/standalone`) |
| `apps/playground` | Interactive studio & demos for `botlings.willslab.ai` |

## Development

```bash
npm install
npm run dev        # Start interactive playground (no prebuild required)
npm test           # Run Vitest suite
npm run typecheck  # Type-check all workspaces
npm run build      # Build all packages + playground
npm run check:size # Verify core gzip bundle budget (<= 22 kB)
```
