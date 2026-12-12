# Implets — Product & Architecture Specification

*Technical and product specification for **`Implets`** (`github.com/willslab-ai/implets` · `https://willslab.ai/implets/`).*

---

## 1. Architecture Overview

- **Zero host-app coupling:** `Implets` is a standalone, MIT-licensed, framework-agnostic library and interactive playground.
- **Two modular layers (plus hosted playground):**
  1. **Renderer (lean, zero runtime deps in core):**
     - React: `<Implet dna="..." mood="work" size={40} lookAt={targetRef} />`
     - Web Component (Vue, Svelte, plain HTML, Gradio/Streamlit, Electron): `<implet-face dna="..." mood="think"></implet-face>`
     - Pure TS / SSR / static SVG: `renderImpletSvg(dna)` & `impletFromSeed(name)`
  2. **Studio (optional drop-in customizer):**
     - `<ImpletStudio value={dna} onChange={setDna} />` (with `@implets/react/studio.css`) — mount in-app or let users customize on `willslab.ai/implets/` and copy the `v2:` DNA string.

### Monorepo Layout (Shipped in `v0.1.0`)
- `packages/core` (`@implets/core`) — Zero-dependency TypeScript geometry, SVG renderer, gaze math, WCAG contrast solver, versioned `v2:` DNA codec, strict input sanitizer, pack registry, and animation runtime. Hard budget: **`≤ 25 kB` gzip** for the full base catalog (12 bodies + 40 base accessories + gaze physics + pack registry; currently ~23 kB gzipped, CI-enforced via `.github/workflows/ci.yml`).
- `packages/react` (`@implets/react`) — `<Implet />` and `<ImpletStudio />`.
- `packages/web-component` (`@implets/web-component`) — Zero-framework `<implet-face>` custom element (npm entry sharing `@implets/core` plus self-contained `@implets/web-component/standalone` browser bundle).
- `apps/playground` — Hosted at **`https://willslab.ai/implets/`** (Vite static build).

---

## 2. Base Character & Accessory Catalog (Shipped in `v0.1.0`)

- **12 Body Silhouettes:** `pebble`, `orb`, `squircle`, `pill`, `cloud`, `clover`, `star`, `gem`, `drop`, `hex`, `dome`, `wedge`
- **2 Finishes:** `Matte` (`clay`) and `Gloss` (`gloss`)
- **Color Palette & Contrast:** 18 curated body presets, 10 curated accessory presets, plus arbitrary custom `#RRGGBB` hex (`c=8b5cf6`, `tc=ff8800`, canonicalizing preset hexes back to names). Eye dark/light polarity uses real **WCAG contrast ratio** against the body hex (dark eyes on violet/indigo, light eyes on obsidian `#1f2430` and slate `#475569`).
- **6 Eye Shapes:** `pill`, `round`, `almond` (*Cool*), `happy`, `anime`, `star`
  - **Default Eye Size:** **Large (`1.48` / `L`)** — centered on the 7-step scale `[0.78, 1, 1.24, 1.48, 1.72, 1.98, 2.22]` (`XS`, `S`, `M`, `L`, `XL`, `2XL`, `Max`).
- **6 Feelings:** `Lively` (`auto`), `Calm` (`none`), `Happy`, `Wink`, `Curious`, `Sleepy`
- **5 Studio Audition Moods:** `Idle`, `Think`, `Work`, `Happy`, `Alert`
### v2 wardrobe

Each row is a separately editable layer. Studio registers the 20 extra items from `@implets/core/studio-pack` alongside 40 core items. Pack IDs in the last column use the `@studio/` prefix in DNA.

| Tab | Layer | Key | Core | Studio |
| --- | --- | --- | --- | --- |
| Head | Hair | h | quiff, curly, mohawk, bob, pigtails, ponytail, updo, side-part | afro, braids |
| Head | Hats | t | beanie, beret, cowboy, cap, crown, tophat, wizard, bow-hair | bucket |
| Head | Features | r | cat-ears, sprout, halo | rabbit, fox, bear, horns, antenna |
| Face | Glasses | g | round, shades, cat, visor, monocle, aviator | |
| Face | Facial hair | f | mustache, beard, goatee, long-beard | |
| Face | Cheeks | d | freckles, blush | heart, patch, star |
| Extras | Neckwear | n | bowtie, scarf, tie, bandana | |
| Extras | Necklaces | j | pearls, star-necklace | |
| Extras | Earrings | i | earrings | hoops |
| Extras | Audio | a | headphones | headset |
| Extras | Wings | b | | angel, bat, fairy, cape |
| Extras | Effects | x | sparkle | hearts, bolt, planet |

Each key can take a color suffix `c` and scale suffix `s`. Eight size steps run from 60% to 200% in 20% increments. For example, `v2:orb:gloss:h=bob,hc=espresso,t=beanie,ts=1.2,d=freckles,i=earrings,c=14b8a6` combines a bob and beanie with freckles and earrings. Hair and facial hair have separate silver streak options (`hw=1` and `fw=1`). Facial hair inherits the hair color by default. V2 replaces the four-slot format and establishes a new seed mapping.

## 3. Studio

The live character sits beside the editor on large screens and above it on phones. Body and Eyes lead directly to their choices. Head, Face and Extras each open one collection at a time. Jewelry groups two independent layers. Dots identify collections with equipped items.

- Select a tile to equip its prop. Select it again to remove it. Only equipped items show size and color controls.
- Surprise me mixes curated looks and open combinations. A tab lock preserves all its layers. Undo restores up to 30 changes.
- The playground remembers light or dark appearance and initially follows the system preference.
- The DNA and export controls support editable DNA, SVG, PNG and share links. The HTML snippet uses the same v2 renderer as the playground.

---

## 4. Lazy-Loaded Add-On Packs Architecture

- **Shipped in `@implets/core`:**
  - Module contract `{ id, slot, label, draw(anchors, palette, acc), thumbViewBox? }`.
  - Namespaced `@pack/item` DNA tokens (e.g., `t=@holidays/santa`); unknown/unloaded tokens render nothing gracefully.
  - Opt-in runtime registration via `registerPack(pack)`.
  - *Trust boundary:* DNA strings, config objects, and render options are strictly whitelisted/sanitized; pack `draw()` callbacks are trusted executable host extensions.
- **Planned Add-On Pack Packages (Post-v0.1):**
  - `@holidays`, `@seasons`, `@retro`, `@dev`, `@fantasy`, `@community`, plus `<ImpletStudio packs={[...]} />` convenience prop.

---

## 5. Playground Demos & Roadmap

### Shipped in `v0.1.0` Playground (`apps/playground`)
1. **Interactive `<ImpletStudio />`** with SVG/PNG download and canonicalized `?dna=` share links.
2. **Crowd Reacting in Waves:** 24 live Implets tracking the pointer with distance-delayed wave ripples.
3. **"Show me the SVG" Exploded-Layer Switch:** Separates SVG layers while live gaze tracking stays active, showing live SVG node count and raw SVG size.
4. **3D Light Source Control:** Live light angle slider updating radial gradient (`cx/cy/fx/fy`) and specular highlight.
5. **`lookAt` + Shy Login Buddy:** Tracks email input & approval button, turns shy on password focus, and sleeps on tab blur.
6. **Zero-JS README SVG Mode:** `renderImpletSvg(dna, { mode: 'readme' })` emits CSS-keyframe animated SVG without scripts.

### Implet Passport

The playground integrates Create → Issue and Edit → Update through the Studio footer slot. The framework-agnostic `@implets/passport` package renders a fixed-format passport and exports its public Character Poster. Standalone identities are SELF-ISSUED. An optional validated host preload supplies owner authority and registry-resolved stamps. [Package guide](../packages/passport/README.md) · [Format and integration contract](PASSPORT.md)

### Planned Roadmap (Post-v0.1)
- **Umbrella `implets` package** re-exporting core & React once `@implets/*` `0.1.0` is published.
- **Studio Redo** and color-drag undo debouncing.
- **CSS Custom-Properties Pose Engine:** Drive poses via CSS custom properties (`--turn`, `--tilt`, `--roll`, `--eye-x`, `--eye-y`, `--blink`) to scale smoothly to hundreds of simultaneous animated Implets.
- **Live GitHub Repo Status Implet (`/gh/OWNER/REPO.svg`) & `/u/<github-login>` lookup:** Cookie-free, log-free, immutably cached SVG service.
- **The Adoption Wall & Remix Cards:** Interactive shelf with parent/child DNA comparison cards.
- **Accessory PR Contact-Sheet CI Workflow:** Automated visual matrix across all 12 bodies, light/dark colors, and extreme gazes.
