<p align="center">
  <a href="https://willslab.ai/botlings/">
    <img src="./docs/assets/hero-cast.svg" alt="Seven Botlings: Sunny, Synth, Halo, Cobalt, Dusty, Slick and Moss" width="100%" />
  </a>
</p>

<h1 align="center">Botlings</h1>

<p align="center">
  <strong>Bring your AI agent to life.</strong><br>
  3D avatars that follow your cursor, blink and change mood. Pure SVG, ~22 kB gzipped, zero WebGL.
</p>

<p align="center">
  <a href="https://willslab.ai/botlings/"><strong>Open Botling Studio ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="#try-it-in-10-seconds"><strong>Try it in 10 seconds</strong></a>
  &nbsp;·&nbsp;
  <a href="#play-as-your-botling"><strong>Play as your Botling ↗</strong></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@botlings/core"><img alt="npm version" src="https://img.shields.io/npm/v/@botlings/core?style=flat-square&color=2563eb&labelColor=0e1420&label=%40botlings%2Fcore"></a>
  <a href="https://www.npmjs.com/package/@botlings/core"><img alt="npm downloads per week" src="https://img.shields.io/npm/dw/@botlings/core?style=flat-square&color=2563eb&labelColor=0e1420"></a>
  <img alt="Core size, about 22 kB gzipped" src="https://img.shields.io/badge/core-~22_kB_gzip-2563eb?style=flat-square&labelColor=0e1420">
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-2563eb?style=flat-square&labelColor=0e1420">
  <a href="https://github.com/willslab-ai/botlings/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/willslab-ai/botlings?style=flat-square&color=2563eb&labelColor=0e1420"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-2563eb?style=flat-square&labelColor=0e1420"></a>
</p>

<p align="center">
  <img src="./docs/assets/follow-cursor.gif" alt="Seven Botlings turning their bodies and eyes to follow a moving cursor" width="100%" />
</p>

Botlings give any website, app, chatbot or README a little 3D character with real eye tracking, natural blinks, moods and a body that turns toward your cursor. Every Botling is crisp, self-contained SVG, and its whole look fits in one shareable DNA string.

Built by **Will Cunningham** ([WillsLab.ai](https://willslab.ai)) through collaboration with coding agents.

## Try it in 10 seconds

Paste these two lines into any HTML page, then move your pointer.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@botlings/web-component@0.3.0/dist/standalone.js"></script>
<botling-face dna="v1:squircle:gloss:es=round,c=2563eb" size="96"></botling-face>
```

Swap the `dna` for any look you design in the Studio.

## Design yours in Botling Studio

Pick from **12 body shapes**, **40+ accessories**, gloss or clay finishes and any color. Hit randomize until one feels like yours, then copy its DNA, download it as SVG or PNG, or share a link.

<p align="center">
  <a href="https://willslab.ai/botlings/"><img src="./docs/assets/studio.gif" alt="Botling Studio: randomizing looks and switching body shapes while the Botling watches the cursor" width="100%" /></a>
</p>

<p align="center"><a href="https://willslab.ai/botlings/"><strong>Open Botling Studio ↗</strong></a> &nbsp;·&nbsp; free, no login</p>

## Moods for every agent state

Switch expressions with one prop: `idle`, `happy`, `think`, `work`, `alert`, `wink` or `sleepy`. Pointer tracking and blinks come built in, so your agent can show it's thinking, working or done.

<p align="center">
  <img src="./docs/assets/moods-showcase.svg" alt="Seven Botlings showing the idle, happy, thinking, working, alert, wink and sleepy moods" width="100%" />
</p>

## Play as your Botling

Your Botling isn't just an avatar. Take it into the **Botlings Arcade** on willslab.ai and play as it. Every game accepts a `?dna=` link, so a friend can play as the exact Botling you built.

<table>
<tr>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/botling-survivor/"><img src="./docs/assets/play-botling-survivor.gif" alt="Botling Survivor gameplay: a Botling steering through a growing swarm" width="100%"></a>
<p><a href="https://willslab.ai/games/botling-survivor/"><strong>Botling Survivor ↗</strong></a><br>Glide around the lab arena, evolve your accessories into wild weapons, and dare your friends to beat your run.</p>
</td>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/botling-drop/"><img src="./docs/assets/play-botling-drop.gif" alt="Botling Drop gameplay: Botlings stacking and merging in a laser chamber" width="100%"></a>
<p><a href="https://willslab.ai/games/botling-drop/"><strong>Botling Drop ↗</strong></a><br>Stack and merge squishy Botlings inside a live laser chamber. Keep your stack clear of the Zap Line.</p>
</td>
<td width="33%" valign="top">
<a href="https://willslab.ai/games/inside-job/"><img src="./docs/assets/play-inside-job.gif" alt="Inside Job gameplay: one Botling holds the door while the other grabs the donut and escapes" width="100%"></a>
<p><a href="https://willslab.ai/games/inside-job/"><strong>Botlings: Inside Job ↗</strong></a><br>One Botling holds the door, the other grabs the loot. Send one link to pull off the heist together.</p>
</td>
</tr>
</table>

Try it: [play Survivor as Slick](https://willslab.ai/games/botling-survivor/?dna=v1:pill:gloss:e=1,es=round,t=quiff,tc=gold,g=shades,gc=raven,gt=sun,n=tie,nc=crimson,c=1e293b) or [play Drop as Dusty](https://willslab.ai/games/botling-drop/?dna=v1:dome:clay:e=1,t=cowboy,tc=espresso,n=bandana,nc=crimson,f=mustache,fc=espresso,c=f59e0b).

## Where Botlings can live

| Use case | How | Why it fits |
|---|---|---|
| **Websites & web apps** | `<Botling />` or `<botling-face>` | A mascot that watches your visitors on portfolios, onboarding, help buttons and empty states |
| **AI chat & agent UIs** | React or Web Component + `mood` prop | Show `think`, `work` and `happy` while your agent runs |
| **GitHub READMEs, docs & slides** | Download SVG from [Botling Studio](https://willslab.ai/botlings/) | A crisp vector graphic, around 8 kB, that scales to any size |
| **Discord, Slack, X & profiles** | Download a 512×512 PNG from [Botling Studio](https://willslab.ai/botlings/) | A clean transparent avatar anywhere that only takes images |

### Put one on your GitHub profile

Design a Botling, click **SVG** in the Studio, commit the file to your `username/username` profile repo, and add it to your profile README:

```md
<img src="./my-botling.svg" width="120" alt="My Botling">
```

## Quick start

### React

```bash
npm install @botlings/react
```

```tsx
import { Botling, BotlingStudio } from '@botlings/react'
import '@botlings/react/studio.css' // only needed when embedding <BotlingStudio />

export function Mascot() {
  return <Botling dna="v1:squircle:gloss:es=round,c=2563eb" mood="work" size={64} />
}
```

### Plain HTML, Vue, Svelte or any page

Use the two-line snippet above, or install `@botlings/web-component` from npm to share the `@botlings/core` accessory pack registry with your bundler.

```html
<botling-face dna="v1:hex:gloss:e=1,es=almond,t=mohawk,tc=crimson,g=visor,gc=cyan,gt=clear,n=headphones,nc=silver,c=06b6d4" mood="think" size="64"></botling-face>
```

### TypeScript and server-side rendering (zero dependencies)

```bash
npm install @botlings/core
```

```ts
import { botlingFromSeed, renderBotlingSvg } from '@botlings/core'

const config = botlingFromSeed('my-project-bot')
const svg = renderBotlingSvg(config, { size: 128 })
```

### Lazy-loaded accessory packs (0 bytes in core)

```ts
import { registerPack } from '@botlings/core'

registerPack({
  id: 'holidays',
  name: 'Holidays',
  items: [/* { id, slot, label, draw(anchors, palette, acc) } */]
})
// DNA strings like `t=@holidays/santa` now render.
```

Want to build a pack everyone can use? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Botlings in the wild

- **[willslab.ai](https://willslab.ai)**: the Botlings Studio and all three Arcade games.
- **Hermes Desktop mods** (coming soon): 3D Botling avatars for the Hermes agent chat app.

Using Botlings somewhere? Open a pull request to add it here.

## Contributing

Accessory packs, bug reports and new ideas are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). If Botlings made you smile, a ⭐ helps other builders find it.

---

## For contributors

### Monorepo packages

| Package | Description |
|---|---|
| `packages/core` (`@botlings/core`) | Zero-dependency 3D geometry, WCAG shading palettes, spherical eye projection, gaze physics, versioned DNA codec, SVG renderer, pack registry |
| `packages/react` (`@botlings/react`) | `<Botling />` animated avatar (`lookAt`, `shy`, `exploded`, 3D lighting) and the `<BotlingStudio />` drop-in customizer |
| `packages/botport` (`@botlings/botport`) | Portable passport booklet, 1080 × 1350 Character Poster, identity validation and standalone or hosted saves. [Package guide](packages/botport/README.md) |
| `packages/web-component` (`@botlings/web-component`) | Zero-framework `<botling-face>` custom element, plus a standalone CDN bundle |
| `apps/playground` | Botling Studio, deployed at [willslab.ai/botlings](https://willslab.ai/botlings/) |

### Development

```bash
npm install
npm run dev        # start Botling Studio locally
npm test           # Vitest suite
npm run typecheck  # type-check all workspaces
npm run build      # build all packages + Studio
npm run check:size # enforce the core gzip budget (25 kB)
node scripts/generate-readme-assets.mjs  # regenerate the README SVGs
```

**Security note:** DNA strings, config objects and render options are strictly validated and whitelisted by `@botlings/core`. Accessory pack `draw()` callbacks return SVG markup and are treated as trusted code installed by the host application.

MIT licensed.
