# @implets/passport

Give an Implet a passport with a fixed-format booklet, issuer stamps and a downloadable 1080 × 1350 Character Poster. Built by Will Cunningham / WillsLab through agentic collaboration.

Install `@implets/passport` alongside its peer `@implets/core` (0.3.0 or later, below 1.0). The package exports ESM, TypeScript declarations, scoped CSS and six Latin WOFF2 families with their SIL Open Font Licenses. Consumers can supply their own fonts. Importing the JS works outside a browser.

```ts
import { mountPassport, toPublicPassport } from '@implets/passport'
import '@implets/passport/passport.css'

const result = toPublicPassport(input)
if (result.ok) {
  const book = mountPassport(container, result.value, {
    initialPage: 'cover',
    onShare: showCard
  })
  book.goTo('bio')
  // On logout, remove the private page and slot immediately.
  book.update(result.value, { owner: false, backCoverSlot: null })
  // When the view unmounts
  book.destroy()
}
```

A booklet shows the complete deduplicated collection supplied by the host. Fetch that projection before mounting. A larger `stampCount` marks supplied pages as partial. Pass `registryResolved: true` only for faces resolved against the host's issuer registry. Standalone imports render local tiers. The owner determines whether `backCoverSlot` may mount. Always supply an authenticated owner context independently of routes or query parameters.

`renderPassportCover` and `renderPassportMiniCover` return HTML/SVG markup. Wrap these standalone pieces in a `.passport` element for styling. For card export, call `exportShareCardPng(data)` before the share gesture. On success, create a File using `cardFilename(data.displayName)` and pass it to `sharePreparedFile(file)` on activation. Use `layoutShareCard` and `paintShareCard` to draw the same artwork into an existing canvas.

## Studio and persistence

Run `npm run dev` in the repository root. **Create Implet Passport** opens a sheet with Cover, Bio and Card previews. Issue a callsign to open the booklet and export a backup. Change the Studio look or name and use **Edit Implet Passport** to review the proposed update. The nav chip opens the owner menu. Visit `/?edit=passport` to open the sheet directly.

Standalone is the default. Set `VITE_PASSPORT=off` at build time to hide standalone entry points. A valid host preload before Studio bootstrap selects hosted mode on either build. The host authenticates its owner, validates registrar ownership and public suffixes, reserves full PIDs and atomically stores each write with its request-ID outcome. `resolveMode`, `makeDraft`, `hostedIntent` and `validateReply` implement the client side. An unconfirmed save reconciles through the same request ID.

Standalone uses `localWrite` with an expected snapshot, Web Locks or an IndexedDB writer transaction, and the `implets:passport:v1` localStorage envelope. `readBackup` validates file size and UTF-8 before projecting an import. `backupBlob` exports the public identity. The playground prompts before replacing a saved bearer, keeps hosted imports in a separate read-only facsimile and offers raw recovery for unreadable local bytes.

The [build specification](../../docs/PASSPORT.md) defines the public schema, host interface, MRZ, save transitions, export geometry and browser acceptance matrix.
