# Botlings — Product & Architecture Specification

*Technical and product specification for **`Botlings`** (`github.com/willslab-ai/botlings` · `https://willslab.ai/botlings/`).*

---

## 1. Architecture Overview

- **Zero host-app coupling:** `Botlings` is a standalone, MIT-licensed, framework-agnostic library and interactive playground.
- **Two modular layers (plus hosted playground):**
  1. **Renderer (lean, zero runtime deps in core):**
     - React: `<Botling dna="..." mood="work" size={40} lookAt={targetRef} />`
     - Web Component (Vue, Svelte, plain HTML, Gradio/Streamlit, Electron): `<botling-face dna="..." mood="think"></botling-face>`
     - Pure TS / SSR / static SVG: `renderBotlingSvg(dna)` & `botlingFromSeed(name)`
  2. **Studio (optional drop-in customizer):**
     - `<BotlingStudio value={dna} onChange={setDna} />` (with `@botlings/react/studio.css`) — mount in-app or let users customize on `willslab.ai/botlings/` and copy the ~50-byte `v1:` DNA string.

### Monorepo Layout (Shipped in `v0.1.0`)
- `packages/core` (`@botlings/core`) — Zero-dependency TypeScript geometry, SVG renderer, gaze math, WCAG contrast solver, versioned `v1:` DNA codec, strict input sanitizer, pack registry, and animation runtime. Hard budget: **`≤ 25 kB` gzip** for the full base catalog (12 bodies + 40 base accessories + gaze physics + pack registry; currently ~22 kB gzipped, CI-enforced via `.github/workflows/ci.yml`).
- `packages/react` (`@botlings/react`) — `<Botling />` and `<BotlingStudio />`.
- `packages/web-component` (`@botlings/web-component`) — Zero-framework `<botling-face>` custom element (npm entry sharing `@botlings/core` plus self-contained `@botlings/web-component/standalone` browser bundle).
- `apps/playground` — Hosted at **`https://willslab.ai/botlings/`** (Vite static build).

---

## 2. Base Character & Accessory Catalog (Shipped in `v0.1.0`)

- **12 Body Silhouettes:** `pebble`, `orb`, `squircle`, `pill`, `cloud`, `clover`, `star`, `gem`, `drop`, `hex`, `dome`, `wedge`
- **2 Finishes:** `Matte` (`clay`) and `Gloss` (`gloss`)
- **Color Palette & Contrast:** 18 curated body presets, 10 curated accessory presets, plus arbitrary custom `#RRGGBB` hex (`c=8b5cf6`, `tc=ff8800`, canonicalizing preset hexes back to names). Eye dark/light polarity uses real **WCAG contrast ratio** against the body hex (dark eyes on violet/indigo, light eyes on obsidian `#1f2430` and slate `#475569`).
- **6 Eye Shapes:** `pill`, `round`, `almond` (*Cool*), `happy`, `anime`, `star`
  - **Default Eye Size:** **Large (`1.48` / `L`)** — centered on the 7-step scale `[0.78, 1, 1.24, 1.48, 1.72, 1.98, 2.22]` (`XS`, `S`, `M`, `L`, `XL`, `2XL`, `Max`).
- **6 Feelings:** `Lively` (`auto`), `Calm` (`none`), `Happy`, `Wink`, `Curious`, `Sleepy`
- **5 Studio Audition Moods:** `Idle`, `Think`, `Work`, `Happy`, `Alert`
- **Head — 20 Items (10 Hair + 10 Hats):**
  - *Hair (10):* `side-part` (*Side Part*), `tuft`, `quiff`, `curly`, `mohawk`, `bob`, `pigtails`, `ponytail`, `bow-hair` (*Hair Bow*), `updo` (*Updo*)
  - *Hats (10):* `beanie`, `beret`, `cowboy`, `cap`, `crown`, `tophat`, `wizard`, `cat-ears`, `sprout`, `halo`
- **Face — Glasses (5) + Flair (9):**
  - *Glasses (5):* `round`, `shades`, `cat` (*Cat-Eye*), `visor`, `monocle`
  - *Flair (9):* `freckles`, `blush`, `earrings`, `sparkle`, `mustache`, `beard`, `goatee`, `long-beard`, `sideburns`
  - *Wisdom:* `hw=1` adds silver temple fades and strands to hair. `fw=1` mixes silver strands into facial hair. Legacy `f=stubble` opens as the close-cropped `beard`.
  - *Smart `Auto` Color Rule:* Facial hair (`mustache`, `beard`, `goatee`, `long-beard`, `sideburns`) inherits `topperColor` only when the equipped topper is **Hair** (never a hat); otherwise falls back to `autoHair`.
- **Neck & Gear — 7 Items:** `bowtie`, `scarf`, `tie`, `headphones`, `bandana`, `pearls`, `star-necklace` (*Star Charm*)
- **Per-Item Scaling:** Every accessory slot supports 7 steps `[0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8]` (`60%` … `180%`, default `100%`). Bilateral cheek/ear items (`sideburns`, `earrings`) scale individually around each left/right anchor.

---

## 3. `<BotlingStudio />` UI / UX Spec (Shipped in `v0.1.0`)

- **3-Column Responsive Shell:** Left category rail (`Body | Eyes | Head | Face | Neck`) with per-category Lock/Unlock buttons for Randomize → Center pinned live stage → Right inspector pane.
- **Stage Controls & Backdrop:**
  - Default **Soft** backdrop is a mid-tone neutral studio gradient (`#858d9e → #687082 → #545b6c`) so both Obsidian and Pearl silhouettes read clearly.
  - Top-left: 4-dot backdrop switcher (`Soft | Light | Dark | Checker`).
  - Top-right: 16px Lucide SVG icons (`Undo2`, `Dices`, `MoreHorizontal`) — 30-step Undo, Randomize respecting locks, and Clear/Reset overflow.
  - Bottom-left: Actual-size **34px mini preview** inset.
  - Bottom-right: Inline editable **Botling name** + cute-name generator.
  - Below stage: 5-button **Live Mood Audition** strip (`Idle | Think | Work | Happy | Alert`).
- **High-Contrast Stepped Size Sliders:** Rounded 5px track with active fill, end labels (`XS` … `Max` / `60%` … `180%`), and click-to-reset current value badge; stay mounted and disabled when `None` is selected.
- **Single Compact Color Chip + Popover:** Shows resolved color (with `✦` indicator when `Auto`), `On this bot` dynamic strip, curated presets, color well, and `#RRGGBB` hex input.
- **Bottom DNA & Export Bar:** Live editable DNA input, **Copy DNA**, **Copy SVG**, plus playground actions (**Download SVG**, **Download PNG**, **Share Link**).

---

## 4. Lazy-Loaded Add-On Packs Architecture

- **Shipped in `v0.1.0` (`@botlings/core`):**
  - Module contract `{ id, slot, label, draw(anchors, palette, acc), thumbViewBox? }`.
  - Namespaced `@pack/item` DNA tokens (e.g., `t=@holidays/santa`); unknown/unloaded tokens render nothing gracefully.
  - Opt-in runtime registration via `registerPack(pack)`.
  - *Trust boundary:* DNA strings, config objects, and render options are strictly whitelisted/sanitized; pack `draw()` callbacks are trusted executable host extensions.
- **Planned Add-On Pack Packages (Post-v0.1):**
  - `@holidays`, `@seasons`, `@retro`, `@dev`, `@fantasy`, `@community`, plus `<BotlingStudio packs={[...]} />` convenience prop.

---

## 5. Playground Demos & Roadmap

### Shipped in `v0.1.0` Playground (`apps/playground`)
1. **Interactive `<BotlingStudio />`** with SVG/PNG download and canonicalized `?dna=` share links.
2. **Crowd Reacting in Waves:** 24 live Botlings tracking the pointer with distance-delayed wave ripples.
3. **"Show me the SVG" Exploded-Layer Switch:** Separates SVG layers while live gaze tracking stays active, showing live SVG node count and raw SVG size.
4. **3D Light Source Control:** Live light angle slider updating radial gradient (`cx/cy/fx/fy`) and specular highlight.
5. **`lookAt` + Shy Login Buddy:** Tracks email input & approval button, turns shy on password focus, and sleeps on tab blur.
6. **Zero-JS README SVG Mode:** `renderBotlingSvg(dna, { mode: 'readme' })` emits CSS-keyframe animated SVG without scripts.

### Botport

The playground integrates Create → Issue and Edit → Update through the Studio footer slot. The framework-agnostic `@botlings/botport` package renders a fixed-format passport and exports its public Character Poster. Standalone identities are SELF-ISSUED. An optional validated host preload supplies owner authority and registry-resolved stamps. [Package guide](../packages/botport/README.md) · [Format and integration contract](BOTPORT.md)

### Planned Roadmap (Post-v0.1)
- **Umbrella `botlings` package** re-exporting core & React once `@botlings/*` `0.1.0` is published.
- **Studio Redo** and color-drag undo debouncing.
- **CSS Custom-Properties Pose Engine:** Drive poses via CSS custom properties (`--turn`, `--tilt`, `--roll`, `--eye-x`, `--eye-y`, `--blink`) to scale smoothly to hundreds of simultaneous animated Botlings.
- **Live GitHub Repo Status Botling (`/gh/OWNER/REPO.svg`) & `/u/<github-login>` lookup:** Cookie-free, log-free, immutably cached SVG service.
- **The Adoption Wall & Remix Cards:** Interactive shelf with parent/child DNA comparison cards.
- **Accessory PR Contact-Sheet CI Workflow:** Automated visual matrix across all 12 bodies, light/dark colors, and extreme gazes.
