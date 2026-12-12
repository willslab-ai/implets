# Implet Passport

**Build spec v2 · package contract · data format v1.** Designed by Will Cunningham / WillsLab through agentic collaboration.

Build the three interactive design comps with `npm run build:packages && node docs/comps/passport/build.mjs`. Each generated HTML file opens directly, with its fonts and core renderer embedded. Use the [booklet](comps/passport/booklet.tpl.html) for page order and navigation, [Character Poster, option B](comps/passport/share-cards.tpl.html) for the public card, and [Studio flow](comps/passport/studio-flow.tpl.html) for the sheet. The [shared art](comps/passport/shared.js) and [theme tokens](comps/passport/shared.css) fix the geometry and colors. The [earlier art studies](comps/passport/reference/README.md) are historical.

### Glossary

| Term | Meaning |
|---|---|
| Leaf | One navigable booklet page with a stable ID, such as `bio` or `visas:1`. |
| Spread | Two adjacent leaves displayed together on desktop. |
| Facsimile | A read-only local view of an imported hosted Implet Passport. |
| Owner context | Authority supplied by the host after authentication, or control of the editable standalone identity. |
| `writeVersion` | Storage version used to detect concurrent writes. Every successful save advances it. |
| `revision` | Printed version of the bearer's look and callsign. Style-only saves retain it. |
| Effective tier | The tier used for stamp ordering, rings and captions after issuer resolution. |

## 1. Identity and authority

An Implet Passport gives an Implet a portable identity, a booklet for its visits to worlds, and a public share card. Any host can issue one. A standalone Studio can issue one in the browser. The full `(registeredAt, pid)` identifies the bearer. The original registrar and issue date survive every edit. Changing the look or callsign advances the printed revision. Every save requires an explicit action.

The public document describes what the issuer claims. `registeredAt` and each stamp's `tier` remain claims until a future v2 signature protocol verifies them. V1 treats `sig` as opaque. A host authenticates the owner and authorises each write itself, mints IDs, and resolves stamp faces and tiers from its own issuer registry. Without a host issuer registry **every stamp has effective tier local**, including stamps in an editable standalone backup. Display stored claims as local/unverified. A SELF-ISSUED identity always prints registrar code SLF. Unknown issuers receive no verified or ranked authority. Window events notify observers after changes. A listener cannot grant ownership, award a stamp or confirm a save.

A public booklet can display issuer-resolved tiers supplied by its host. An imported hosted file in standalone has separate **facsimile** state with a visible “Unverified” treatment on every stamp. Its claimed tiers confer no trust. “Issued by X. Open it there to edit.” The facsimile has no save, conversion, owner link or private slot. Opening or closing it leaves the editable identity intact. A validated `SELF-ISSUED` backup can become the local editable identity on explicit import. Host presence, validated at bootstrap, determines hosted mode regardless of what any document claims.

## 2. Appearance and pages

| Part | Locked treatment |
|---|---|
| Cover | `obsidian` (Obsidian Cobalt), `navy-gold` (Midnight Gold), `emerald-gold` (Emerald Gold), `arctic-slate` (Arctic Slate). Use the exact crests, leatherette, foil, spine and frame in the shared art. |
| Cover copy, top to bottom | IMPLETS · UNIVERSAL REGISTRY, crest, PASSPORT, OFFICIAL IMPLET PASSPORT, chip, OPEN STANDARD · S01. The exterior belongs to the universal registry. |
| Interior | `obsidian` (Obsidian Holo), `cream` (Banknote Cream), `ice` (Ice Polycarbonate). All twelve cover/paper pairs work. |
| Signature | `clean` (Caveat), `diplomat` (Sacramento), `flourish` (Herr Von Muellerhoff), `scribble` (initial and FNV-1a name-seeded stroke), `doodle` (Caveat and small face). Regenerate from the normalized bearer name. |
| Mini cover | Foil bot face and spine on leatherette. Obsidian before issue, then the saved cover. Stage pill 18 px, nav 13 px, sheet header 30 px. |

### Booklet

**Page format.** Like a real passport, every leaf has the same fixed size, cover included. It uses the TD3 booklet page in portrait (88 × 125 mm), rendered at a native 400 × 568 CSS px. A spread puts two of these pages side by side as one landscape object. The closed cover sits alone on the right of the spine, and a lone last page sits on the left; the book slides to stay centred as it opens or closes. Scale the whole book as one object to fit the available width (never above native size), so page size never changes when turning pages. Leaf content must fit its page at native size: no per-page growth, clipping or interior scroll. On the bio page the MRZ sits at the bottom of the page, just above the folio.

1. `cover` opens the booklet. On desktop, `notice` and `bio` form the first spread. The notice carries the registry proclamation, holo seal, total stamp count and **Share Implet Passport card**. In owner context, add a staged cover/interior/signature picker, explicit Save style, and **Customize in Implets Studio ↗**. The bio page carries the live portrait, muted micro-portrait, seal, callsign and tag, build, gear, registrar, issue date, revision, signature and two MRZ lines.
2. `visas:1` starts at printed PAGE 04. Each leaf is watermarked paper with a folio and IMPLETS UNIVERSAL REGISTRY footer. Only earned stamps occupy the page. Leave the remaining paper blank. The earliest eligible stamp lands first, up to four per page with slight fixed tilts.
3. `records` renders generic per-world entries from `PassportRecord`, in supplied order. Show “No records yet” for an empty list.
4. `security` mounts the host's private DOM slot **only** while an authorised owner context and a supplied slot are both present. In public mode omit the page, nav control and slot content from the DOM. Tear them down immediately on an owner-to-public transition. The comp's owner slot reads “Host-provided private page”.

Prev/Next and named jump buttons work with keyboard, pointer or touch. Keep a stable **leaf** ID even when two leaves share a desktop spread. The Bio tab selects the bio leaf directly. On a narrow screen Notice has its own button. On a spread both leaves share one Bio button. Show one leaf at a time only on a narrow portrait screen (≤640 px wide, portrait), scaled to fit the width with the same page proportions, with navigation outside it and a container-sized MRZ. Any landscape view, including a phone turned sideways, shows two-page spreads. On a short landscape screen (≤500 px tall) fit the spread to the screen height as well, and keep Prev/Next reachable at the screen edges.

Turning pages animates as a page hinged on the spine (about 650 ms). Forward turns the right-hand page over to the left to reveal the next spread; back turns the left-hand page over to the right. On a single page, forward lifts the page away to the left and back lays the previous page down over it. A new turn first completes any turn in progress. Horizontal swipes (touch or pen) and the Left/Right arrow keys turn pages as well. Preserve the selected leaf across resize. If a visa disappears, clamp to the last remaining visa. A vanished private page leads to records. Unknown IDs lead to cover. Disable Prev/Next at the endpoints. Suppress page motion, gaze animation and stamp animation under reduced motion.

### Stamps and page allocation

A booklet needs the host's **complete**, bounded collection. A card/list summary may carry a truncated list plus `stampCount`. Use the authoritative count for the displayed total and `+N`, and derive pagination from the deduplicated stamps actually provided. Request the complete projection before mounting a hosted booklet. If completeness cannot be established, label it a partial collection and never fabricate stamps or additional occupied pages. A host providing a card summary must include its global top four when available.

Deduplicate by normalized `(issuer, stampId)`. Earliest `earnedAt` wins a duplicate, and exact timestamp ties for the same key retain the first supplied face. Sort visas by `earnedAt` ascending, then `issuer` ascending, then `stampId` ascending (ASCII). For the card, sort the same unique entries by tier (verified, ranked, local), then newest `earnedAt`, then issuer and stampId ascending.

Each face uses issuer-supplied `category`, plain-text `title` (word wrap, split a long single word), `meta`, `issuer` and UTC `DD MMM YY`. Fit each line within the shape. Support hex, circle, rect, seal and banner. Every shape has solid double rings for verified, a dashed inner ring for ranked, and a dashed outer ring at 82% opacity for local. A verified footer says VERIFIED with the date. Escape XML text and attributes, including ampersands and apostrophes. The renderer knows shapes and tiers. The host knows which IDs and achievements exist.

For `n` unique stamps the number of visa leaves is `2 × ceil((ceil(n/4) + 1) / 2)`. Mobile uses these same numbered leaves singly. Exclude the partially filled last occupied leaf from the blank count.

| Stamps | Occupied leaves | Fully blank leaves | Total visa leaves |
|---:|---:|---:|---:|
| 0 | 0 | 2 | 2 |
| 1 | 1 | 1 | 2 |
| 4 | 1 | 1 | 2 |
| 5 | 2 | 2 | 4 |
| 8 | 2 | 2 | 4 |
| 128 | 32 | 2 | 34 |

## 3. Package and public data

Ship `@implets/passport` as framework-agnostic ESM. Declare `@implets/core` as a **peerDependency** `>=0.5.0 <1` and a matching devDependency for workspace builds. Externalize core. Build after core with esbuild, terser and declaration emit. Export JS and types from `.`, scoped styles from `./passport.css`, and list CSS in `sideEffects`. Wire the workspace into root build/typecheck and alias `@implets/passport` to its source in Vitest. Core keeps its own 25 kB gzip gate. Measure the published Implet Passport JS entry (≤20 kB gzip, core external) and **passport.css** (≤6 kB gzip) separately. Smoke-test a packed tarball in a clean consumer by importing the JS, compiling the types and resolving the CSS.

No top-level access to window, document, fonts, canvas or ResizeObserver. Create observers, listeners and unique SVG ID counters per mount, seeded by a document-unique mount prefix. Disconnect and dispose on unmount. Scope CSS resets, custom properties and selectors to the Implet Passport root. Mounting the package initiates zero requests. The Studio supplies fonts; its standalone flow makes zero **third-party** requests. Lazy-load first-party Latin WOFF2 faces at the first Implet Passport surface or export. The Studio shows its Passport pill on first paint, so it loads its faces with its first stylesheet and preloads the three UI faces, which means its text never re-measures after drawing. Include their SIL OFL files. The six comp fonts together occupy under 200 KiB, the total Studio font transfer budget before HTTP compression.

| Family | Required weights | Role |
|---|---|---|
| Space Grotesk | 500, 600, 700 | Headings, callsign, cover |
| Plus Jakarta Sans | 400, 500, 600, 700 | UI and notice |
| JetBrains Mono | 500, 600, 700 | Data, labels, tag and MRZ |
| Caveat | 600 | Clean and doodle |
| Sacramento | 400 | Diplomat |
| Herr Von Muellerhoff | 400 | Flourish and scribble initial |

### 3.1 Validate and project

`toPublicPassport(input: unknown): {ok:true, value:PassportPublic} | {ok:false, reason:string}`. On failure expose a field/reason, never the raw file. Construct fresh allowlisted objects on every path, including host responses. Treat inputs as plain records and scalar fields as their stated types. Never coerce strings to numbers. Strip C0/C1 controls, DEL and bidi formatting characters (including ALM, LRM/RLM, embeddings, overrides and isolates) from text. Validate identifiers after cleaning, normalize case only where specified. Count lengths in Unicode code points. Reject missing required fields except where the table specifies a default.

First check an import's byte length **≤256 KB (256,000 bytes)** before reading, then UTF-8 JSON, then the plain envelope `{format:'passport', v:1, passport:<plain object>}`. Only then project the nested document. Unknown keys are discarded throughout. Never reinterpret a malformed registrar as self-issued.

| PassportPublic field | Type and action |
|---|---|
| `v` | Required integer literal 1. Reject other formats. |
| `pid` | Required string, exactly ten uppercase Crockford characters `[0-9A-HJKMNP-TV-Z]`. Reject invalid length or alphabet. |
| `displayName` | Keep ASCII letters, digits, spaces, underscores and hyphens. Trim and collapse spaces, preserve case. Reject normalized lengths outside 2–14. Sheet limits input to 14 and disables save under 2. |
| `dna` | Required string, ≤512 characters before decoding. Require `parseImpletDna` success, then `encodeImpletDna` to canonical v2 and check the cap again. Reject failure. |
| `registeredAt` | Required, uppercase-normalize. Accept literal SELF-ISSUED or ASCII domain ≤40 chars with ≥2 labels. Each label is 1–63 letters/digits/hyphens, starts/ends alphanumeric. Reject scheme, credentials, paths, ports, empty labels and trailing dots. |
| `registrarCode?` | SELF-ISSUED always forces SLF, even with a valid supplied code. For a domain accept three uppercase ASCII letters. Missing/invalid uses the first label's letters only, first three, padded on the right with X. X.IO and 42.FM both give XXX. |
| `createdAt` | Required UTC epoch milliseconds, finite integer from 0 through 253402300799999 (end of year 9999). Reject invalid. Use this identical date range for stamps. |
| `revision` | Required integer 1..9999, reject invalid persisted values. On a look/name save use `min(9999, old+1)`. It stays at 9999 on subsequent revisions. |
| `coverStyle` | Four exact cover tokens in section 2. Missing/unknown → obsidian. |
| `pageStyle` | Three exact interior tokens. Missing/unknown → cream. |
| `signatureStyle` | Five exact signature tokens. Missing/unknown → clean. |
| `stamps` | Missing → []. Reject non-array or >500 supplied entries before traversal. Drop malformed individual entries, then deduplicate and sort. |
| `stampCount?` | Integer 0..1,000,000. If absent/invalid use unique list length. If smaller, raise to unique length. A valid larger count is authoritative for a truncated list. |
| `worldsCount?` | Integer 0..1,000,000. Omit if invalid or absent. |
| `records?` | Missing → []. Reject non-array or >20 entries. For each record require nonempty printable strings `game`, `label`, `value`; optional `detail`. Clean, trim and truncate each to 32. Drop malformed entries and omit invalid detail. |

| PassportStamp field | Type and action |
|---|---|
| `issuer` | Required domain per registrar rules (≤40), normalized lowercase. SELF-ISSUED is an identity marker outside the issuer domain grammar. Drop bad stamp. |
| `stampId` | Required, matches `^[a-z0-9_]{1,32}$`. Drop bad stamp. Face lookup uses this ID within the issuer's registry. |
| `earnedAt` | Required integer epoch milliseconds in the createdAt range. Drop bad stamp. |
| `tier` | Required verified, ranked or local. Drop other values. The host resolves effective tier independently. Without its issuer registry project every stamp as local/unverified before sorting or rendering. |
| `title` | Required string. Uppercase, keep ASCII letters, digits, spaces and `★ · : . ' / & + -`, trim/collapse, truncate to 20. Drop stamp if empty. |
| `category?` | Same face-text normalization, truncate to 24. Omit invalid/empty. |
| `meta?` | Same face-text normalization, truncate to 16. Omit invalid/empty. |
| `shape?` | hex, circle, rect, seal, banner. Missing/unknown → rect. |
| `ink?` | cobalt, teal, gold, sky, mint, rose. Missing/unknown → cobalt. |
| `sig?` | Null or opaque cleaned string ≤256. Missing → null. Drop stamp for non-string/non-null or oversized signature. Never paint or interpret it in v1. |

All host-provided hrefs (including function results, Studio, restore, owner and public links) must be relative or absolute `http:`/`https:`. Reject control/bidi characters, backslashes, protocol-relative URLs, credentials and other schemes, parse against the page URL, verify the resulting protocol again and assign through DOM properties. Omit an invalid optional link. An invalid required link disables the affected hosted operation with an integration error. Use `noopener` for new windows. Render text via `textContent` or properly escaped SVG.

### 3.2 Printed ID and MRZ

Mint ten uniform characters from `0123456789ABCDEFGHJKMNPQRSTVWXYZ` using `crypto.getRandomValues`. A host atomically reserves the **full PID** within its registrar namespace and retries minting on collision. The printed number (`IP-7K4M-9P2Q`, first eight chars in two groups) and tag (`7K4`, first three) are display-only. All lookups and conflicts use the full PID and registrar. Show dotted placeholders before issue.

Return two **raw** 44-character strings. Escape only when inserting markup. Draw raw characters to canvas. Line 1 is `P<`, three-letter code, uppercased name with each non-alphanumeric replaced by `<`, right-filled with `<` to 44. Line 2 is `IP` + **all ten PID characters** + code + UTC `YYMMDD(createdAt)` + its digit + `I991231` + the digit for `991231` + twelve `<` fillers + two decimal revision digits capped at 99. ICAO 9303 digits are the sum of character values multiplied by repeating weights 7,3,1, modulo 10. Digits map to themselves, A–Z to 10–35, filler to 0. Restart weights for each date.

Before issue, keep line 1 with the prospective registrar code and current callsign. Line 2 is `IP`, ten PID fillers, the code and 29 fillers covering both dates, their digits, remaining fields and revision. Both lines remain 44 characters. The Create sheet’s bio preview updates the name as the bearer types.

Golden vectors use Will and PID 7K4M9P2Q8R. Each pair below is literal raw text, in order: EXAMPLE.COM on 2026-12-07 at R01, R99, R100, then X.IO at R01 at `2026-12-31T16:00:00-08:00` (already January 1 UTC). Substituting 42.FM for X.IO yields the same last pair.

```text
P<EXAWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
IP7K4M9P2Q8REXA2612074I9912315<<<<<<<<<<<<01

P<EXAWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
IP7K4M9P2Q8REXA2612074I9912315<<<<<<<<<<<<99

P<EXAWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
IP7K4M9P2Q8REXA2612074I9912315<<<<<<<<<<<<99

P<XXXWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
IP7K4M9P2Q8RXXX2701013I9912315<<<<<<<<<<<<01
```

### 3.3 Booklet entry points

Expose `mountPassport(target, data, options)` → `{update(data), goTo(pageId), destroy()}`, `renderPassportCover`, `renderPassportMiniCover` and pure `paginateVisas`. Options include initial page, authorised owner context, optional private `backCoverSlot`, validated `studioHref` and callbacks `onPageChange`, `onShare` and `onStyleChange`. A callback requests a save; apply saved state after acknowledgement. Reconcile an update against the current page. Use `renderImpletSvg(dna,{animated:true,idPrefix})` and `mountImpletSvg` for the live portrait. Release gaze handles, observers and events on page replacement or destroy.

### 3.4 Public card — Character Poster

`layoutShareCard(publicData): CardOp[]` is deterministic and DOM-free. Define the discriminated union below over typed art tokens and normalized public data. Each op has a target `box:{x,y,width,height}` and, where relevant, a rotation about its center. Exclude records, private slots, signatures of authenticity and host state from the card projection.

```ts
type Box = { x: number, y: number, width: number, height: number } // native pixels
type FontToken = 'heading' | 'label' | 'data' | 'mrz' // families and weights in §3
type PublicFace = Pick<PassportStamp, 'issuer' | 'stampId' | 'earnedAt' | 'title' |
  'category' | 'meta'> & {
  tier: 'verified' | 'ranked' | 'local' // effective tier
  shape: 'hex' | 'circle' | 'rect' | 'seal' | 'banner'
  ink: 'cobalt' | 'teal' | 'gold' | 'sky' | 'mint' | 'rose'
}
type CardOp = { box: Box } & (
  | { kind: 'background', cover: CoverStyle, paper: PageStyle }
  | { kind: 'portrait', dna: string, mutedBody: boolean }
  | { kind: 'art', art: 'crest' | 'seal' | 'rosette', theme: CoverStyle }
  | { kind: 'text', text: string, font: FontToken, tracking: number }
  | { kind: 'callsign', name: string, tag: string, fontPx: number }
  | { kind: 'signature', style: SignatureStyle, name: string, scale: number }
  | { kind: 'issuedSeal', date: string, degrees: number }
  | { kind: 'more', count: number }
  | { kind: 'rule', weightPx: number }
  | { kind: 'mrzStrip', lines: readonly [string, string] }
  | { kind: 'stamp', face: PublicFace, degrees: number }
)
type PaintResult<T> = { ok: true, value: T } |
  { ok: false, code: 'context' | 'portrait' | 'tainted' | 'encode', message: string }
```

| Element | Native pixels on 1080 × 1350 canvas |
|---|---|
| Band and paper | Foil band y 0–156, crest 104, printed number right. Interior guilloche rosette, diameter 620, behind hero. |
| Portrait and registrar | Hero 500 centered in y 168–728, 150 seal lower right, muted 96 ghost upper right. REGISTERED AT starts at (70,206). |
| Callsign and tag | Center combined run at y 730 in x 40–1040. Max name 128 px Space Grotesk 700. Fit inside the height left by the signature. Reserve the measured 52 px mono tag, its tracking and 18 px gap. Sum per-character advances, then choose the largest fitting size. |
| Signature | Center measured, rotated ink in x 190–890, y 862–984 (700 × 122). Include overhang, the initial/stroke and doodle face. **Floor for normalized names of 2–6 characters** is v1 scale 2.6 (clean 70.2 px, diplomat 78 px, flourish 98.8 px, doodle 59.8 px plus face, scribble 296.4 × 109.2 px). For taller short runs, anchor the signature at y 984 and raise the split within y 730–984, fitting the callsign above it. Widen symmetrically if needed. Longer names shrink uniformly to the default box. Reserve 1 px for antialiasing at each edge. |
| Data row | y 984. Build/gear, issued/revision, stamp count/worlds. |
| Stamp strip | y 1100–1246, inside x 40–1040. Use 144 × 119 nominal faces tilted −6°, +5°, +4°, −4°. Reserve space for +N. For zero, use the dated ISSUED seal and FRESH ISSUE · READY FOR FIRST STAMP. Keep every rotated corner inside the strip. |
| MRZ | Bottom strip starts below stamps. Two raw 44-char lines in 25 px mono. |

`paintShareCard(ops, canvas): Promise<PaintResult<void>>` and `exportShareCardPng(data): Promise<PaintResult<Blob>>`. Set the backing store to exactly 1080×1350 at every device pixel ratio. Await `document.fonts.load(font, text)` for the actual glyph runs, with a 5-second deadline, then choose and measure a system fallback for failed faces. Recheck name **and tag** with `measureText` at paint. Fit signature ink using actual bounding boxes, rotation and decorations, preserving the short-name floor above. Use conservative metrics when bounding-box metrics are unavailable.

Draw cover and paper with gradients and patterns. Draw crests, seals, strokes, stamps and stars from typed token tables using Path2D, gradients and fillText. Draw ★ as a path. Place MRZ and tracked labels character-by-character using explicit advances. Only Implet portraits pass through SVG → Image. Render core with `animated:false`, a unique `idPrefix` and `mutedBody:true` for the ghost. Serialize a self-contained SVG with the SVG `xmlns`, reject external resource references, decode its Blob URL, draw to a scratch canvas and read a pixel to verify origin cleanliness before compositing. The pipeline requires neither canvas filters nor `ctx.letterSpacing`.

Return typed errors for missing context, decode, taint and null/failed PNG encoding. Revoke temporary URLs in finally blocks after decode or download dispatch, close temporary image bitmaps if used and release retained Blob references. For a download, lowercase the normalized name, replace unsupported filename characters with hyphens, trim, default to `implet`, append `-passport.png`. Prepare the File before the share gesture; when `navigator.canShare({files})` is true call `navigator.share({files})` on activation. A user cancellation returns quietly. Otherwise offer the PNG download, including after an unsupported or failed share.

## 4. Studio integration

Use the existing controlled name and change callbacks in the playground, and put the Create/Edit button in `<ImpletStudio />`'s `stageSlot`: a pill centered on the top edge of the stage, between the backdrop picker and the ⋯ menu (Will, 2026-12-09: the footer button was easy to miss). `stageSlot` is the only API addition; keep core unchanged. The playground owns the nav chip, sheet, viewer and persistence adapter.

### 4.1 Bootstrap and host interface

A host can supply an optional `keep` action with a label (1–32 characters), synchronous `available()` and `run()` returning a promise of `saved`, `already`, `cancelled` or `unavailable`. The optional `signInAvailable()` controls the restore link wording independently of enrollment. Studio validates and binds these methods to the host action.

Resolve mode **once**, before reading local identity. `VITE_PASSPORT` accepts `standalone` (default when unset) or `off`. Invalid build values fail configuration validation. A valid preload supplied before the Studio module selects **hosted**, including on an `off` deployment. With **no preload**, `off` hides all Implet Passport entry points and ignores the edit deep link; `standalone` enables the local flow. A present but malformed preload fails closed with a host integration error and disables issue/edit. This lets a deployment stage the host script while every ordinary deployment ships standalone.

The host places `window.__IMPLETS_HOST__` before Studio loads. Require `registrar` to be a valid domain equal to `location.hostname` or a parent at a **dot boundary**, ignoring case. A sibling, suffix-only match, IP literal or public suffix alone is invalid. The host checks the public suffix list before emitting its preload and explicitly configures any owned parent registrar. The client validates domain syntax and dot-boundary hostname binding. For local development and Playwright, use a test-only DNS or hosts mapping from `studio.example.com` to loopback and serve the fixture over locally trusted HTTPS with registrar `EXAMPLE.COM`. Exercise the same binding checks as production. Never infer the operating mode from `registeredAt`.

```ts
type Snapshot = { passport: PassportPublic, writeVersion: number }
type Draft = {
  requestId: string
  expectedPid: string | null
  expectedWriteVersion: number | null
  kind: 'issue' | 'update' | 'theme'
  displayName: string
  dna: string
  coverStyle: CoverStyle
  pageStyle: PageStyle
  signatureStyle: SignatureStyle
}
type Rejection = {
  code: 'conflict' | 'invalid' | 'denied' | 'unavailable'
  message: string
  current?: Snapshot
}
type SaveReply = { ok: true, snapshot: Snapshot } | { ok: false, error: Rejection }
type Outcome = { state: 'pending' | 'absent' } |
  { state: 'settled', reply: SaveReply }

interface PassportPreload {
  registrar: string
  registrarCode?: string
  next?: { label: string, href: string, blurb?: string }
  initial: { saved: Snapshot | null }
  savePassport(draft: Draft): Promise<SaveReply>
  reconcile(requestId: string): Promise<Outcome>
  ownerHref(pid: string): string
  publicHref(pid: string): string
  restoreHref: string
}
```

Every interface member is required except those marked `?`. `next` is the host's call to action after a save (for example **Play a game →** on a games site). Validate its href like any other; drop an invalid `next` rather than failing. `initial.saved:null` means hosted first run. Read the saved look directly from `initial.saved.passport.dna` when the snapshot exists. Validate the entire initial snapshot and registrar binding. Keep unsaved drafts in memory. Resolve and validate every href; ownerHref opens the owner's booklet and must be distinct from publicHref, which supplies the public share link. Example paths are `/passport/`, `/passport/?look=7K4M9P2Q8R` and `/passport/#restore`. A URL or a view flag never authorises access.

When a preload appears on an origin that already has a standalone identity, ignore the local store for Studio identity and writes. Offer an explicitly selected standalone backup export from that store. Leave local bytes intact. A hosted first run shows **Already have an Implet Passport? Pair or restore →** via restoreHref before the Issue button.

### 4.2 Saving, conflicts and recovery

Maintain a positive safe-integer **writeVersion** outside PassportPublic. Start at 1 on issue. Each successful save, including style-only, increments it exactly once. At numeric exhaustion reject further writes with a storage/version error. Save only actual changes. Never accept stamps, records, registrar, revision or timestamps as editable draft fields.

**Hosted.** Generate a random requestId once per submitted intent. On issue send both expectations as null (owner has no identity). Otherwise send the full saved PID and writeVersion. The host scopes the operation to its registrar and authorised owner, checks both expectations atomically, computes the transition, and stores the idempotency outcome with the write. Replaying the same requestId and same payload returns the original result. Reject reuse with a different payload. The host projects its result to public fields plus the separate writeVersion before returning it.

Validate and project the reply before updating UI. On issue require a valid newly minted full PID, registeredAt equal to the preload registrar, valid createdAt, revision 1 and writeVersion 1. On update require unchanged PID, registrar **and** createdAt, revision exactly old+1 capped at 9999 for a normalized look/name change, or exactly old for a style-only change. Require the expected writeVersion transition, requested styles, canonical DNA and normalized displayName matching the submitted draft. Reject mismatched kind or an unchanged draft. Carry current host-resolved stamps and records from the public response.

**Unknown save outcome**

1. **R-SAVE-1** — After a 15-second timeout, transport failure or invalid success response, retain the draft and requestId. Disable resubmission and show “Checking whether your Implet Passport was saved”.
2. **R-SAVE-2** — Reconcile by requestId. Pending or unavailable keeps the outcome unknown and offers **Check again**. Validate settled success as above and emit one notification per requestId, including when the original reply arrives late.
3. **R-SAVE-3** — On settled rejection show its typed code/message and any validated current projection. Authoritative absence permits an identical retry with the same requestId. Resolve the old intent before starting a changed one. A similar write cannot establish success.

**Standalone serialization**

1. **R-SAVE-4** — Store `{v:1, passport, writeVersion}` at `implets:passport:v1`. Issue expects an empty store. An existing local identity must be SELF-ISSUED with a valid writeVersion. Treat any other stored value as unreadable under R-SAVE-9.
2. **R-SAVE-5** — Inside `navigator.locks.request('implets:passport:v1', …)`, re-read and validate the envelope, compare expected full PID and writeVersion, compute and write the complete result before acknowledging. Serialize imports through the same path.
3. **R-SAVE-6** — Without Web Locks, every participating tab takes an IndexedDB readwrite transaction on the same coordinating object store. In its first request callback, synchronously read/compare/set the authoritative localStorage envelope. Release the transaction after the write. Keep awaits and network calls outside the callback.
4. **R-SAVE-7** — On ambiguous transaction completion re-read and reconcile the exact proposed envelope before emitting. If neither serialization facility is usable, explain why saves are unavailable and offer read-only viewing and backup export. An unlocked localStorage read/set cannot implement CAS.

**Conflict.** On a stale expectation, show “This Implet Passport changed in another tab or device”, keep the submitted draft, and show saved/current versus proposed look, name and styles. Offer **Reload saved version** or **Review my changes**. Reviewing re-bases explicitly selected changes on the current snapshot; show the new diff and require another Save. A different PID requires an explicit identity choice, never rebase onto a different bearer. Use storage events to refresh a clean view and flag an open dirty draft without replacing it.

**Storage failure and recovery**

1. **R-SAVE-8** — Catch inaccessible storage and quota/setItem errors. Keep the draft and offer retry/backup after a failed write. Emit success only after acknowledgement.
2. **R-SAVE-9** — Corrupt JSON and invalid envelopes, including missing writeVersion, block issue/replacement. Offer raw-file recovery followed by a separate confirmed reset. Preserve unreadable bytes until reset.
3. **R-SAVE-10** — A missing entry can mean first visit or eviction. Show Create and **Import an Implet Passport file**. If an entry observed this session disappears, report possible eviction and require restore or explicit new issue.
4. **R-SAVE-11** — Prompt for a downloadable backup immediately after standalone issue. Export only `{format:'passport',v:1,passport}`. Confirm before replacing a readable identity. Import takes the active local writeVersion + 1, or 1 if empty, and retains validated revision, registrar, createdAt and PID.

### 4.3 Editing and presentation

On issue, an available host keep action follows the next step. Studio invokes it directly in the click gesture. Saved and already enrolled show the saved confirmation. Cancellation leaves the action available. An unavailable action restores the recovery-key link label.

Keep three distinct values: the saved snapshot, the Studio working look/name, and the sheet draft copied at open. On entry, look precedence is valid `?dna=`, supported adoption/remix input, saved identity, then the playground default. With an Implet Passport, initialize the name from its **displayName** regardless of incoming look. Adopt, randomize and DNA links change only the look. Typing a name or using the name dice is an explicit name edit. Opening the sheet never writes. Cancel/Esc discards sheet edits and preserves the pre-sheet Studio state. Revert restores both saved DNA and saved displayName to Studio; it does not write. A successful save updates both the saved snapshot and Studio name/look.

Canonicalize **both** DNA values through core, normalize both names, compare the three style enums separately. On the stage pill and nav, use saved cover and bearer identity. First visit shows **Create Implet Passport**. After issue show **Edit Implet Passport** with name and tag; an unsaved Studio identity difference adds amber **LOOK CHANGED**. The nav chip opens the owner menu, with Revert when changed. In standalone offer import and backup; in hosted mode offer the public link. **Open my booklet** always selects the owner destination.

#### Where it lives

The Studio nav chip opens the owner menu. The stage pill opens Create or Edit. From the owner’s booklet, **Customize in Implets Studio ↗** returns to the saved identity. Any bearer can download the share card. Hosted bearers also appear in games and leaderboards, have a public booklet link, and can pair or restore on other devices through their host.

To change a look, try it in Studio, follow the amber indicator to **Edit Implet Passport**, review the diff and choose **Update Implet Passport**. Revert restores the saved look and name. Studio opens with the saved look by default. Style edits keep the current printed revision.

#### Sheet actions

| Sheet draft | Primary action | Confirmation |
|---|---|---|
| Normalized callsign under 2 chars | Disabled; inline “Enter at least 2 characters.” | Keep focus and draft |
| First issue | **Issue Implet Passport** | ISSUED on bio, backup offer in standalone |
| Look or name differs, optionally style too | **Update Implet Passport** with before/after revision | AMENDED on bio; one revision transition and one write |
| Only style differs | **Save style** with current revision | Quiet “Style saved” |
| No change | Disabled “No changes yet” | No write |

List every changed dimension in the diff. For a rename show **Name: Will → Poppy** even when the look is unchanged. For look changes include side-by-side portraits; for combined edits show the selected style changes as well. The notice-page style picker uses the same explicit save and conflict rules. After a save, the sheet is titled **<Name> is ready!** on issue. It says what the Passport is for (the host's `next.blurb`, or a backup reminder in standalone), then offers one primary action: the host's `next` link, or **Download backup** in standalone. After that come **See my Passport** (hosted issue: “See my Passport · save your key”) and a small **Share ↗**, which opens the card with download, share and, when hosted, Copy public link. **Close** returns to Studio.

Use a native modal dialog, focus the callsign, trap focus, support Esc/Cancel and restore the opener. Desktop preview and form are side by side. At ≤640 px show a **collapsed** preview summary across the top, then the callsign first in the scrollable form, then the cover, interior and signature pickers on the mid-grey desk tray. Pin primary/cancel actions in a sticky bar above the safe-area inset. Track visualViewport height/offset on resize and scroll, collapse preview and bring the focused callsign into view as the iOS keyboard opens. Keep nav and footer controls reachable at 390 px. `?edit=passport` opens Edit with a saved Implet Passport, Create without one. Consume only that parameter using history.replaceState, preserving other params and hash, even when the flow is disabled.

Emit `implets:dna-change` on window with public `{dna,name}`, debounced 400 ms after user-driven working-look/name changes and **never on mount**. Cancel an outstanding debounce on teardown. Emit `implets:passport-save` once per acknowledged save with `{passport,reason:'issue'|'update'|'theme'}`, including reconciled success. These notifications do not persist or authorise anything.

## Signed stamps v1

`stampMessage(stamp, passport)` encodes six UTF-8 lines joined with LF and no trailing newline. In order, they contain `implet-stamp/v1`, the lowercase ASCII registrar domain, canonical ten-character Passport pid, lowercase ASCII issuer domain, stamp ID and decimal integer epoch milliseconds. Titles, metadata, tier and artwork are presentation fields outside the signature.

`verifyStamp(stamp, passport, keys)` accepts a trusted map in the form `{ [issuer]: { [kid]: rawPublicKeyBase64url } }`. It performs no network requests. The wire signature is `ed25519:<kid>:<unpadded base64url signature>`. The key ID is the first 12 base64url characters of SHA-256 of the raw 32-byte public key. Results are `valid`, `invalid`, `unsigned`, `unknown-key` or `unsupported` when WebCrypto Ed25519 is unavailable.

The issuer publishes `/.well-known/passport-issuer.json` containing `issuer`, `spec: "implet-stamp/v1"` and a `keys` array. Each key has `kid`, `alg: "Ed25519"`, `publicKey` and `status` (`active` or `retired`). Active keys sign on read. Retired keys continue to verify saved copies. Remove compromised keys from the trusted set. There is no per-stamp revocation. Saved stamps on deleted Passports and purged stamps continue to verify while their key is trusted.

### Changelog

**0.3.0** uses v2 character DNA and registers the Studio wardrobe for booklet and card rendering. The passport envelope and backup schema retain their own version.

**0.2.0** adds the optional hosted keep action, canonical stamp message encoder, offline Ed25519 verifier and shared test vector.

## 5. Tests and acceptance

The design comps illustrate the flow; the following tests gate the implementation. Run the existing root typecheck, test, build and check:size gates as well.

| Runner | Acceptance |
|---|---|
| Vitest, pure logic | Fuzz envelope, shape, length, character and URL validation. Cover PID/registrar collisions, trusted-vs-imported projections, short registrar codes, raw 44-column MRZ golden vectors, UTC rollover, deterministic signatures, name/tag advances, rotated bounds, deduplication, top-four ordering and all six pagination vectors. Snapshot typed layout ops independent of a browser. |
| Vitest/jsdom and storage adapters | Use a single-window storage adapter with explicit throwing read/setItem and missing-entry stubs for R-SAVE-8–11, including a missing writeVersion. Test conflicting identity choices. Exercise duplicate requestIds, late success, reconciliation, invalid echo, typed rejections and exactly one event. Test preload precedence/off, invalid registrar and hrefs, no automatic save on navigation/adopt/randomize, explicit rename/dice, Cancel/Revert and the 400 ms debounce. |
| Playwright **dev-only dependency**, Chromium **and WebKit** | Use real modal, focus, font, SVG decode, canvas, object URL and share/download paths. jsdom 26 lacks showModal, canvas getContext, URL.createObjectURL and document.fonts. Stubbing them does not establish rendering or keyboard acceptance. |
| Playwright, two pages in one browser context | Race two style writers, two first issues and import versus update. Assert full PID/writeVersion CAS, exactly one winning write and cross-page storage events. Run against native Web Locks (R-SAVE-5), then mask `navigator.locks` on both pages to exercise real IndexedDB serialization (R-SAVE-6–7). Exercise timeout/reconciliation against a controllable host fixture (R-SAVE-1–3). |
| Vitest, standalone authority | Import a SELF-ISSUED backup claiming registrarCode EXA with verified and ranked stamps. Assert code SLF on both MRZ lines and effective local on every face before top-four sorting. Snapshot dashed outer rings, local opacity and absence of VERIFIED. Repeat the tier assertions for a hosted facsimile. |
| Card raster | Decode the exported PNG and assert exactly 1080×1350. Run 12 themes × 5 signatures × names of 2 and 14 chars (including 14 × W) × 0/1/4/128 stamps = 480 layouts per browser. Also test 12 × M and 9 × W in each signature. Assert the §3.4 short-name floor for Will, two-character names and wide or descending six-character runs in all five styles. Assert painted ink bounds for the name **plus tag**, rotated signature, decorations and all tilted stamps against their actual boxes. Exercise delayed/missing fonts, untainted reads, error results, URL cleanup and share fallback. |
| Booklet and Studio | 1280 px desktop spreads and side-by-side sheet; 390×664 single pages and 844×390 / 667×375 landscape spreads at the fixed page ratio with no content overflow or page scroll in landscape, page-turn animation, swipe and arrow-key navigation, reachable tabs, unclipped MRZ, visible Create Implet Passport. Check all page-count vectors and resizing/removal while selected. Public DOM contains neither security page nor slot; owner needs a slot. Exercise editable imports and unverified facsimiles, hosted first-run restore before issue, distinct owner/public destinations and style-only confirmation. |
| Focus and keyboard | At 390×664 test native dialog tab cycle, Enter, Esc, focus restoration, first visible callsign and sticky action before/after visual viewport contraction and preview toggles. Check actual iOS Safari keyboard on device for release acceptance; desktop WebKit and viewport emulation cover the geometry only. Honor reduced motion. |
| Network and consumer | Intercept all requests; isolated package mount/export initiates zero. Standalone Studio permits lazy same-origin fonts/assets and zero third-party traffic. Verify clean installed JS/types/CSS, scoped host styles, font licenses and all byte budgets. |

Use neutral host fixtures such as EXAMPLE.COM and /passport/. Keep the public surface limited to the documented identity, stamps and records.
