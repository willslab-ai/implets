# Botport — Official Botling Passport (Build Spec)

*Status: **design locked, not yet implemented**. This is the build spec for the new `@botlings/botport` package and the Botport flow in `apps/playground` (Botlings Studio). Designed by **Will Cunningham / WillsLab** through agentic collaboration.*

**Visual source of truth:** [`docs/comps/botport/`](comps/botport/)
- `share-cards.tpl.html` — Public Share Card (Option B chosen) and the alternatives that were considered.
- `studio-flow.tpl.html` — the Studio Create/Edit flow, every button and sheet state, and the "where it lives" map.
- `shared.css` / `shared.js` — working reference logic: cover crests, the mini cover icon, signatures, MRZ, stamps, and the Option B card layout. Port it to typed modules rather than reinventing it.
- `reference/` — the approved cover/bio prototype (4 covers × 3 interiors) and the signatures + visa-pages prototype.

Build the comps with `npm run build:packages && node docs/comps/botport/build.mjs`, then open `docs/comps/botport/*.html` in a browser.

---

## 1. What a Botport is

Botlings play three roles:
1. **A living widget:** DNA → an interactive SVG Botling, via `@botlings/core`.
2. **A portable character identity:** a **Botport** (`OFFICIAL BOTLING PASSPORT`), a passport-style booklet for a player's avatar or an AI agent's persona.
3. **Worlds:** games and apps where a Botling travels and collects stamps.

A Botport is an **open standard**. Any site can issue one, and the exterior cover carries no site branding.

- **Permanent:** `pid` (10-char Crockford Base32), issue date, stamps and records.
- **Freely editable:** look (`dna`), callsign (`displayName`), cover, interior and signature. Look or name edits bump `revision` (`R01`, `R02`, …). Style edits do not.
- **Immutable `REGISTERED AT`:** the site that first issued it (`WILLSLAB.AI`, `COOLGAME.DEV`, …), or `SELF-ISSUED` when there is no host.
- **Stamps** carry an `issuer` domain and a nullable `sig`, reserved for future offline-verifiable Ed25519 signatures.

`@botlings/botport` is **backend-agnostic**. Accounts, storage, device pairing, recovery and stamp awarding all belong to the host site. The package renders, sanitizes and exports, and nothing more.

## 2. Visual system (locked)

- **4 universal covers** (`coverStyle`): `obsidian` *Obsidian Cobalt* · `navy-gold` *Midnight Gold* · `emerald-gold` *Emerald Gold* · `arctic-slate` *Arctic Slate*.
  - Exact gradients, foil and crests are in `shared.css` and `shared.js` → `crest()`.
  - Cover text: `BOTLINGS · UNIVERSAL REGISTRY` · crest · `BOTPORT` · `OFFICIAL BOTLING PASSPORT` · e-passport chip · `OPEN STANDARD · S01`.
- **3 interiors** (`pageStyle`): `obsidian` *Obsidian Holo* · `cream` *Banknote Cream* · `ice` *Ice Polycarbonate*. Any cover pairs with any interior.
- **5 name-matched signatures** (`signatureStyle`): `clean` (Caveat) · `diplomat` (Sacramento) · `flourish` (Herr Von Muellerhoff) · `scribble` (initial + procedural stroke from FNV-1a `hash(name)`) · `doodle` (Caveat name + tiny Botling face).
- **Typography:** Space Grotesk (display) · Plus Jakarta Sans (UI) · JetBrains Mono (data/MRZ).
- **Booklet pages, with stable IDs:**
  - `cover`
  - `bio`: live portrait + ghost micro-portrait + holo seal + bio fields + MRZ.
  - `visas:<n>`: blank watermarked pages, stamps land chronologically 4 per page, always 1–2 blank pages ahead, even count on desktop. No pre-labelled empty boxes.
  - `records`
  - `security`: a private, host-injected back cover; absent from the DOM when not provided.
- **Stamp trust tiers** (identical on booklet and card): `verified` = solid double ring · `ranked` = standard ink with a dashed inner ring · `local` = dashed outer ring at 82% opacity.
- **Mobile (390 px):** Prev/Next + jump tabs (no reliance on edge swipes), interior scroll, the MRZ sized from container width so it never clips, `prefers-reduced-motion` respected.

## 3. Package: `packages/botport` (`@botlings/botport@0.1.0`)

- **Dependencies:** `@botlings/core@^0.3.0` only (external, not bundled). No React, no other runtime deps. ESM, built with the same `esbuild` + `terser` + `tsc --emitDeclarationOnly` pipeline as `packages/core`.
- **Exports:** `"."` (JS + types) and `"./botport.css"`. Set `"sideEffects": ["*.css"]`.
- **Workspace wiring:** add to root `build:packages` (after core), `typecheck` (`tsc -b`) and `vitest`. Extend `scripts/check-size.mjs` with a second budget: **`@botlings/botport` ≤ 20 kB gz JS, ≤ 6 kB gz CSS**.
  - `@botlings/core` stays untouched: no Botport code goes into core. Core 0.3.0 measures about 22 kB gz against its 25 kB budget, and that headroom is for core features, not Botport.
- **No network by default:** the package never injects font links or makes requests. It ships CSS font stacks with system fallbacks, and hosts provide the fonts.
- **Suggested modules:** `types.ts`, `sanitize.ts`, `pid.ts`, `mrz.ts`, `signature.ts`, `art.ts` (crests, mini cover, seal, chip, stamps, watermark), `booklet.ts`, `card-layout.ts` (pure), `card-paint.ts` (canvas), `botport.css`, `index.ts`.

### 3.1 Types (public-only by construction)

```ts
export type CoverStyle = 'obsidian' | 'navy-gold' | 'emerald-gold' | 'arctic-slate'
export type PageStyle = 'obsidian' | 'cream' | 'ice'
export type SignatureStyle = 'clean' | 'diplomat' | 'flourish' | 'scribble' | 'doodle'
export type StampTier = 'verified' | 'ranked' | 'local'
export type PageId = 'cover' | 'bio' | `visas:${number}` | 'records' | 'security'

export interface BotportStamp {        // the issuer's own registry resolves the face before passing it in
  issuer: string                       // lowercase domain, e.g. 'coolgame.dev'
  stampId: string                      // [a-z0-9_]{1,32}
  earnedAt: number                     // ms epoch; chronological order
  tier: StampTier
  title: string                        // ≤ 20 chars, rendered uppercase
  category?: string                    // ≤ 24 chars
  meta?: string                        // ≤ 16 chars
  shape?: 'hex' | 'circle' | 'rect' | 'seal' | 'banner'
  ink?: 'cobalt' | 'teal' | 'gold' | 'sky' | 'mint' | 'rose'
  sig?: string | null                  // reserved for v2; never rendered
}
export interface BotportRecord { game: string; label: string; value: string; detail?: string }  // each ≤ 32 chars
export interface BotportPublic {
  v: 1
  pid: string
  displayName: string
  dna: string                          // canonical v1: DNA
  registeredAt: string                 // 'WILLSLAB.AI' | 'COOLGAME.DEV' | 'SELF-ISSUED' ...
  registrarCode?: string               // 3 letters for the MRZ
  createdAt: number
  revision: number                     // 1..9999
  coverStyle: CoverStyle
  pageStyle: PageStyle
  signatureStyle: SignatureStyle
  stamps: BotportStamp[]
  stampCount?: number                  // total, if `stamps` is truncated
  worldsCount?: number
  records?: BotportRecord[]
}
export function toPublicBotport(input: unknown): BotportPublic | null  // allowlist-copy + sanitize; drops unknown keys
```

`BotportPublic` has no secret fields, and every renderer and the card exporter accept only this type. Device tokens, recovery keys and pairing codes never enter this package.

### 3.2 Untrusted-input rules (AGENTS.md principle 4)

- **`pid`:** `/^[0-9A-HJKMNP-TV-Z]{10}$/`. Standalone mint: 10 chars from `crypto.getRandomValues` over `0123456789ABCDEFGHJKMNPQRSTVWXYZ`.
  - Display **`BOTPORT NO.`** = `BP-` + `pid[0..4]` + `-` + `pid[4..8]` (e.g. `BP-7K4M-9P2Q`).
  - **Tag** = `pid[0..3]` (`WILL · 7K4`).
  - URLs use the full 10-char `pid`. Before issue, show `BP-····-····` and `···`.
- **`displayName`:** 2–14 chars, `A–Z a–z 0–9 space _ -`, collapsed whitespace. Hosts may add blocklists or reserved names. Always rendered via `textContent` or escaped SVG text.
- **`registeredAt`:** `SELF-ISSUED`, or an uppercase domain matching `/^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/`, ≤ 40 chars. Anything else becomes `SELF-ISSUED`.
- **`registrarCode`:** `/^[A-Z]{3}$/`. If absent: `SLF` when self-issued, otherwise the first 3 letters of the domain's first label.
- **Enums:** unknown values fall back to `obsidian` / `cream` / `clean`.
- **`dna`:** `parseBotlingDna` → `encodeBotlingDna`. Reject the record if it fails; never render a default Botling under someone's `pid`.
- **Stamps:** enum-check `tier`/`shape`/`ink`; strip `title`/`category`/`meta` to printable `[A-Z0-9 ★·:.'/&+-]` and truncate.
- **SVG ids:** every inline SVG gets a unique `idPrefix`, plus unique gradient ids for crests, seals and mini covers.

### 3.3 MRZ & signatures

- **MRZ:** 2 lines × 44 chars, `<` filler, uppercase.
  - **Line 1** = `P<` + `CODE` + name (A–Z/0–9, every other char → `<`), padded or truncated to 44.
  - **Line 2** = `BP` + `pid[0..9]` + `CODE` + `YYMMDD(createdAt, UTC)` + check digit + `B` + `991231` + check digit, padded with `<` to 42, then `revision` as 2 digits (capped at `99` in the MRZ only).
  - Check digits use ICAO 9303 7-3-1 weighting over the preceding 6-digit date.
- **`renderSignature(style, name)`:** deterministic per name, re-renders on rename. Match `sigHtml()` in `shared.js`.

### 3.4 Booklet API

```ts
export interface MountBotportOptions {
  page?: PageId                        // default 'cover'
  owner?: boolean                      // owner affordances: style picker, 'Customize in Botlings Studio ↗'
  backCoverSlot?: HTMLElement | null   // host-provided private 'security' page; absent → not in the DOM
  studioHref?: string
  onPageChange?: (id: PageId) => void
  onShare?: () => void
  onStyleChange?: (s: { coverStyle?: CoverStyle; pageStyle?: PageStyle; signatureStyle?: SignatureStyle }) => void
}
export interface BotportHandle { update(data: BotportPublic): void; goTo(id: PageId): void; destroy(): void }
export function mountBotport(target: HTMLElement, data: BotportPublic, opts?: MountBotportOptions): BotportHandle
export function renderBotportCover(cover: CoverStyle): string
export function renderBotportMiniCover(cover: CoverStyle, px?: number): string
export function paginateVisas(stamps: BotportStamp[]): BotportStamp[][]
```

- Build the DOM with `createElement` + `textContent`. `innerHTML` is allowed only for package-generated SVG whose values passed §3.2.
- The live portrait uses `renderBotlingSvg(dna, { animated: true, idPrefix })` + `mountBotlingSvg()`, and the cleanup runs on `destroy()`.

### 3.5 Public Share Card — Option B "Character Poster" (1080×1350)

- **API:**
  - `layoutShareCard(data): CardOp[]` — **pure**, deterministic, unit-tested.
  - `paintShareCard(ops, canvas)`.
  - `exportShareCardPng(data): Promise<Blob>` → exactly 1080×1350.
  - Filename `<name>-botport.png`.
- **Never rasterize booklet DOM.** Draw text with `ctx.fillText`. Draw artwork (static Botling via `renderBotlingSvg(..., { animated: false })`, crest, seal, stamps) by turning package-generated SVG strings into `Image` + `drawImage`, the same pattern as `downloadPngFromSvg` in `apps/playground/src/App.tsx`.
- **Fonts:** `await document.fonts.load()` per family before painting (5 s timeout, then system fallback).
- **Layout (px; mirrors `.scb-*` in `shared.css`):**

| Element | Position and content |
|---|---|
| Cover band | 0–156, cover leatherette, 4 px foil rule. Crest 104 px + `BOTPORT` 60 px foil (left), `BOTPORT NO.` + `BP-XXXX-XXXX` 36 px mono foil (right). |
| Background | interior paper + 620 px guilloche rosette centred behind the hero |
| `REGISTERED AT` | label + value at x 70, y 206 |
| Ghost micro-portrait | 96 px, top-right |
| Hero | Botling 500 px centred in y 168–728, holo seal 150 px overlapping the lower right |
| Callsign | `NAME · TAG` centred at y 730, Space Grotesk 700 at `min(128, 760 / (len × 0.66))` px. Tag in mono accent. Must never overflow. |
| Signature | centred at y 868, height 96, scaled to fit 700 px |
| Data row | y 984: `BUILD / GEAR` · `ISSUED · REV` · `STAMPS` (count · worlds) |
| Stamp strip | y 1100–1250, top 4 stamps (verified > ranked > local, then newest), 200 px, tilted, plus `+N`. **0 stamps:** `ISSUED <date>` seal + "FRESH ISSUE · READY FOR FIRST STAMP". |
| MRZ | 2 lines, 25 px mono, full-width strip |

- Must render correctly for all 12 cover × interior combos × 5 signatures, 2- and 14-char callsigns, and 0/1/4/128 stamps.

## 4. Studio integration (`apps/playground`)

**AGENTS.md principle 3 holds:** `<BotlingStudio />` gets no API change and no Botport chrome. Everything lives in `apps/playground/src/botport/*` and is wired in `App.tsx`:
- `host.ts` — read and validate the host preload
- `store.ts` — standalone `localStorage` plus cross-tab sync
- `BotportButton.tsx`, `BotportChip.tsx`, `BotportSheet.tsx`, `BotportViewer.tsx`

The button goes in the existing `footerSlot`. A thin `<BotportBooklet>` React wrapper in `@botlings/react` is optional.

### 4.1 Host contract (optional preload: a classic `<script>` placed before the Studio module)

```ts
window.__BOTLINGS_HOST__ = {
  registrar: 'EXAMPLE.COM',                       // → registeredAt on issue (validated per §3.2)
  registrarCode: 'EXM',                           // optional MRZ code
  initial: { dna, name, botport },                // owner's look + public Botport; used when the URL has no ?dna= / ?u=
  saveBotport: (draft: BotportDraft) => Promise<BotportPublic>,  // host mints pid/revision; Studio validates the result
  restoreHref: '/botport/#restore',               // shows "Already have a Botport? Pair or restore →"
  publicHref: (pid: string) => `/botport/?look=${pid}`  // enables "Copy public link" / "Open my booklet ↗"
}
interface BotportDraft {
  kind: 'issue' | 'update' | 'theme'
  displayName: string
  dna: string
  coverStyle: CoverStyle
  pageStyle: PageStyle
  signatureStyle: SignatureStyle
  expectedRevision?: number
}
```

- **No preload = standalone.** Studio mints the `pid` locally, sets `registeredAt: 'SELF-ISSUED'`, and stores `{ v: 1, botport }` under `botlings:botport:v1`. It syncs across tabs via the `storage` event, with compare-and-swap on `revision`.
  - **Backup:** `<name>.botport.json` = `{ format: 'botport', v: 1, botport }`. **Import** validates via `toPublicBotport` and asks for confirmation before replacing a local Botport.
  - Moving a self-issued Botport into a hosted registry is out of scope for v1.
- **Hosted save:** `saveBotport(draft)` with a 15 s timeout. On reject or timeout, show an inline error and **keep the draft**. Validate the result and check the `pid` matches on update.
- **Events (always dispatched on `window`, public fields only):**
  - `botlings:dna-change` → `{ dna, name }`, debounced 400 ms, on commit.
  - `botlings:botport-save` → `{ botport, reason: 'issue' | 'update' | 'theme' }`.
- **Initial look precedence:** `?dna=` > `?u=` > host `initial` / standalone Botport > random. Opening `?dna=` never modifies a stored Botport.
- **Deep link:** `?edit=botport` opens the Edit sheet.
- **Fonts:** self-host Latin-subset `woff2` files (all SIL OFL) under `apps/playground/public/fonts/` with their license files: Caveat, Sacramento, Herr Von Muellerhoff, Space Grotesk, JetBrains Mono, Plus Jakarta Sans. Standalone Studio makes zero third-party requests.

### 4.2 UX states (match `studio-flow.tpl.html`)

- **Mini cover icon** (`renderBotportMiniCover`): a simplified cover with no text (leatherette, spine, inner frame, foil orbit, foil bot face, foil bar).
  - **Obsidian before issue**, then it follows the owner's `coverStyle`.
  - Used on the footer button (18 px), nav chip (13 px) and sheet header (30 px).
- **Footer button:**

| Visitor state | Button | Opens |
|---|---|---|
| No Botport | solid **`Create Botport`** | Create sheet |
| Botport, look matches | outline **`Edit Botport · NAME · TAG`** | Edit sheet (style/name) |
| Botport, look changed | solid **`Edit Botport · NAME · TAG`** + amber **`LOOK CHANGED`** flag | Edit sheet with before/after |

  "Look changed" = canonical Studio DNA ≠ `botport.dna`, or the Studio name ≠ `displayName`.
- **Nav chip:** dashed `Botport` before issue. After issue: mini cover + `NAME · TAG` + `Rnn`, plus an amber dot when the look has changed.
  - Its menu: header (callsign, `BP-` no., rev, registrar, stamp count) · when changed, **Update Botport to this look** and **↺ Revert Studio to my Botport look** · **Open my booklet** · **Edit Botport** · **Download share card** · hosted: **Copy public link** / standalone: **Download backup** and **Import a Botport file**.
- **Sheet** (`<dialog>` + `showModal()`; centred on desktop, **top-anchored full-height ≤ 640 px** so the keyboard never covers the callsign; Esc closes; focus is trapped and restored):
  - **Left:** live preview tabs (Cover · Bio page · Share card) on a mid-grey "desk" tray (`radial-gradient(#66738c → #4a556b → #384256)`), so dark covers and light papers both stand out.
  - **Right:**
    - **Callsign:** synced both ways with the Studio name field.
    - **Cover / Interior / Signature pickers:** on the same tray.
    - **Read-only `Registered at`:** 🔒, with a `STANDALONE` / `HOSTED` tag.
  - **Primary button:**
    - Create → **`Issue Botport`**.
    - Look or name changed → **`Update Botport · R04 → R05`**, with an amber before/after panel.
    - Style-only change → **`Save style · stays R04`**.
    - No change → disabled **`No changes yet`**.
  - **Hosted with no Botport:** add `Already have a Botport? Pair or restore →`.
- **After issue or save:**
  - An animated green **`ISSUED`** / **`AMENDED`** rubber stamp on the bio preview (static under reduced motion).
  - Actions: **Download share card** · **Open my booklet** (hosted `publicHref` ↗ / standalone `BotportViewer` dialog with no back cover) · **Copy public link** (hosted) / **Download backup** (standalone) · **Back to Studio**.
  - Studio never shows security UI. Pairing and recovery belong to the host's private back cover.
- **Never auto-save.** Adopting a Botling, loading `?dna=` or randomizing only raises the LOOK CHANGED flag.

## 5. Tests & acceptance

The repo gates must pass: `npm run typecheck`, `npm test`, `npm run build`, `npm run check:size`. In addition:

1. **Unit tests (`@botlings/botport`):**
   - `toPublicBotport` drops unknown keys and rejects bad pid, enum, dna or registrar values.
   - Injection in name, stamp or registrar fields renders inert.
   - MRZ lines are exactly 44 chars with correct check digits.
   - Pid display formatting is correct, and the scribble signature is deterministic.
   - `paginateVisas` keeps 1–2 blank pages and an even count.
   - `layoutShareCard` snapshots, and the callsign fit never exceeds the width for 14 × `W`.
2. **Card export:**
   - The PNG is exactly 1080×1350.
   - Visual check of all 12 combos × 5 signatures at 2- and 14-char names and 0/1/4/128 stamps against the comps.
3. **Studio flows (vitest + jsdom):**
   - Standalone Create → Issue writes `botlings:botport:v1` and fires `botport-save{reason:'issue'}`.
   - Changing the look raises the flag. Update bumps `revision` by exactly 1. A style-only save keeps `revision`.
   - `?dna=` leaves storage byte-identical. Revert restores the Botport look.
   - A rejected host save keeps the draft. A two-tab conflict is detected.
   - Standalone makes zero network requests.
4. **A11y & layout:**
   - The sheet and menu are keyboard-operable.
   - At 390×664 the callsign stays above the keyboard and the MRZ never clips.
   - Reduced motion is respected.
   - `@botlings/core` source is untouched by this work.
