<p align="center">
  <a href="https://willslab.ai/implets/">
    <img src="./docs/assets/hero-cast.svg" alt="Seven Implets: Sunny, Synth, Halo, Cobalt, Dusty, Slick and Moss" width="100%" />
  </a>
</p>

<h1 align="center">Implets</h1>

<p align="center">
  <strong>Bring your AI agent to life!</strong><br>
  3D avatars that follow your cursor, blink, and express 15 live moods. Pure SVG, ~22 kB gzipped, zero WebGL.
</p>

<p align="center">
  <a href="https://willslab.ai/implets/"><strong>Build an Implet! ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="#try-it-in-10-seconds"><strong>Try it in 10 seconds</strong></a>
  &nbsp;·&nbsp;
  <a href="#play-as-your-implet"><strong>Play as your Implet! ↗</strong></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@implets/core"><img alt="npm version" src="https://img.shields.io/npm/v/@implets/core?style=flat-square&color=2563eb&labelColor=0e1420&label=%40implets%2Fcore"></a>
  <a href="https://www.npmjs.com/package/@implets/core"><img alt="npm downloads per week" src="https://img.shields.io/npm/dw/@implets/core?style=flat-square&color=2563eb&labelColor=0e1420"></a>
  <img alt="Core size, about 22 kB gzipped" src="https://img.shields.io/badge/core-~22_kB_gzip-2563eb?style=flat-square&labelColor=0e1420">
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-2563eb?style=flat-square&labelColor=0e1420">
  <a href="https://github.com/willslab-ai/implets/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/willslab-ai/implets?style=flat-square&color=2563eb&labelColor=0e1420"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-2563eb?style=flat-square&labelColor=0e1420"></a>
</p>

<p align="center">
  <img src="./docs/assets/follow-cursor.gif" alt="Seven Implets turning their bodies and eyes to follow a moving cursor" width="100%" />
</p>

Implets give any website, app, chatbot, or README a playful 3D character with real eye tracking, natural blinks, expressive moods, and a body that turns toward your cursor! Every Implet is crisp, self-contained SVG, and its whole look fits in one shareable DNA string.

Built by **Will Cunningham** ([WillsLab.ai](https://willslab.ai)) through collaboration with coding agents.

## Try it in 10 seconds

Paste these two lines into any HTML page, then move your pointer.

```html
<script defer src="https://willslab.ai/implets/assets/implet-face-v2.js"></script>
<implet-face dna="v2:squircle:gloss:es=round,c=2563eb" size="96"></implet-face>
```

Swap the `dna` for any look you design in the Studio.

## Design yours in Implet Studio

Pick from **12 body shapes**, **60 accessories**, gloss or clay finishes and any color. Select a prop to wear it and select it again to take it off. Try **Surprise me** until one feels like yours, then copy its DNA, download it as SVG or PNG, or share a link.

<p align="center">
  <a href="https://willslab.ai/implets/"><img src="./docs/assets/studio.gif" alt="Implet Studio: randomizing looks and switching body shapes while the Implet watches the cursor" width="100%" /></a>
</p>

<p align="center"><a href="https://willslab.ai/implets/"><strong>Open Implet Studio ↗</strong></a> &nbsp;·&nbsp; free, no login</p>

## They have all the feels!

Switch expressions with one prop—15 expressive moods including `happy`, `think`, `wink`, `curious`, `alert`, `skeptical`, `mischievous`, `work`, `cozy`, and `sleepy`! Pointer tracking and blinks come built in, so your agent can show it's thinking, working, or celebrating a win.

<p align="center">
  <img src="./docs/assets/all-the-feels.gif" alt="Seven Implets expressing happy, thinking, wink, curious, alert, skeptical, and sleepy moods live" width="100%" />
</p>

## Play as your Implet!

Play the **Implets Arcade** on willslab.ai. Games that support DNA v2 and the Studio pack can load your full look from a `?dna=` link.

<table>
<tr>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/implet-survivor/"><img src="./docs/assets/play-implet-survivor.gif" alt="Implet Survivor gameplay: an Implet steering through a growing swarm" width="100%"></a>
<p><a href="https://willslab.ai/games/implet-survivor/"><strong>Implet Survivor ↗</strong></a><br>Glide around the lab arena, evolve your accessories into wild weapons, and dare your friends to beat your run.</p>
</td>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/implet-drop/"><img src="./docs/assets/play-implet-drop.gif" alt="Implet Drop gameplay: Implets stacking and merging in a laser chamber" width="100%"></a>
<p><a href="https://willslab.ai/games/implet-drop/"><strong>Implet Drop ↗</strong></a><br>Stack and merge squishy Implets inside a live laser chamber. Keep your stack clear of the Zap Line.</p>
</td>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/inside-job/"><img src="./docs/assets/play-inside-job.gif" alt="Inside Job gameplay: one Implet holds the plate to kill the lasers while the other sneaks past the guard, grabs the loot and escapes" width="100%"></a>
<p><a href="https://willslab.ai/games/inside-job/"><strong>Implets: Inside Job ↗</strong></a><br>One Implet holds the door, the other grabs the loot. Send one link to pull off the heist together.</p>
</td>
</tr>
</table>

Open [Slick](https://willslab.ai/implets/?dna=v2:pill:gloss:e=1,es=round,h=quiff,hc=gold,g=shades,gc=raven,gt=sun,n=tie,nc=crimson,c=1e293b) or [Dusty](https://willslab.ai/implets/?dna=v2:dome:clay:e=1,t=cowboy,tc=espresso,n=bandana,nc=crimson,f=mustache,fc=espresso,c=f59e0b) in Studio.

## Where Implets can live

| Use case | How | Why it fits |
|---|---|---|
| **Websites & web apps** | `<Implet />` or `<implet-face>` | A mascot that watches your visitors on portfolios, onboarding, help buttons and empty states |
| **AI chat & agent UIs** | React or Web Component + `mood` prop | Show `think`, `work` and `happy` while your agent runs |
| **GitHub READMEs, docs & slides** | Download SVG from [Implet Studio](https://willslab.ai/implets/) | A crisp vector graphic, around 8 kB, that scales to any size |
| **Discord, Slack, X & profiles** | Download a 512×512 PNG from [Implet Studio](https://willslab.ai/implets/) | A clean transparent avatar anywhere that only takes images |

### Put one on your GitHub profile

Design an Implet, click **SVG** in the Studio, commit the file to your `username/username` profile repo, and add it to your profile README:

```md
<img src="./my-implet.svg" width="120" alt="My Implet">
```

## Quick start

### React

```bash
npm install @implets/react
```

```tsx
import { Implet, ImpletStudio } from '@implets/react'
import '@implets/react/studio.css' // only needed when embedding <ImpletStudio />

export function Mascot() {
  return <Implet dna="v2:squircle:gloss:es=round,c=2563eb" mood="work" size={64} />
}
```

### Plain HTML, Vue, Svelte or any page

Use the two-line snippet above, or install `@implets/web-component` from npm to share the `@implets/core` accessory pack registry with your bundler.

```html
<implet-face dna="v2:hex:gloss:e=1,es=almond,h=mohawk,hc=crimson,g=visor,gc=cyan,gt=clear,a=headphones,ac=silver,c=06b6d4" mood="think" size="64"></implet-face>
```

### TypeScript and server-side rendering (zero dependencies)

```bash
npm install @implets/core
```

```ts
import { impletFromSeed, registerPack, renderImpletSvg } from '@implets/core'
import { studioPack } from '@implets/core/studio-pack'

registerPack(studioPack) // Include all 60 Studio props when opening shared DNA.

const config = impletFromSeed('my-project-bot')
const svg = renderImpletSvg(config, { size: 128 })
```

The core entry includes 40 props. React, the web component and Passport automatically register the 20 additional Studio props. The v2 format uses independent accessory layers. Use matching package versions when sharing DNA across apps.

### Lazy-loaded accessory packs (0 bytes in core)

```ts
import { registerPack } from '@implets/core'

registerPack({
  id: 'holidays',
  name: 'Holidays',
  items: [/* { id, slot, label, draw(anchors, palette, acc) } */]
})
// DNA strings like `t=@holidays/santa` now render.
```

Want to build a pack everyone can use? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Implets in the wild

- **[willslab.ai](https://willslab.ai)**: Implet Studio and all three Arcade games.
- **[Implets for Hermes Desktop](https://github.com/willslab-ai/hermes-plugin-implets)**: 3D Implet avatars and live Implet Studio plugin for Hermes Desktop.

Using Implets somewhere? Open a pull request to add it here.

## Contributing

Accessory packs, bug reports, and new ideas are all welcome! Start with [CONTRIBUTING.md](CONTRIBUTING.md). If Implets made you smile, drop a ⭐ to help other builders find it!

---

## For contributors

### Monorepo packages

| Package | Description |
|---|---|
| `packages/core` (`@implets/core`) | Zero-dependency 3D geometry, WCAG shading palettes, spherical eye projection, gaze physics, versioned DNA codec, SVG renderer, pack registry |
| `packages/react` (`@implets/react`) | `<Implet />` animated avatar (`lookAt`, `shy`, `exploded`, 3D lighting) and the `<ImpletStudio />` drop-in customizer |
| `packages/passport` (`@implets/passport`) | Portable passport booklet, 1080 × 1350 Character Poster, identity validation and standalone or hosted saves. [Package guide](packages/passport/README.md) |
| `packages/web-component` (`@implets/web-component`) | Zero-framework `<implet-face>` custom element, plus a standalone CDN bundle |
| `apps/playground` | Implet Studio, deployed at [willslab.ai/implets](https://willslab.ai/implets/) |

### Development

```bash
npm install
npm run dev        # start Implet Studio locally
npm test           # Vitest suite
npm run typecheck  # type-check all workspaces
npm run build      # build all packages + Studio
npm run check:size # enforce the core gzip budget (25 kB)
node scripts/generate-readme-assets.mjs  # regenerate the README SVGs
```

**Security note:** DNA strings, config objects and render options are strictly validated and whitelisted by `@implets/core`. Accessory pack `draw()` callbacks return SVG markup and are treated as trusted code installed by the host application.

MIT licensed.
