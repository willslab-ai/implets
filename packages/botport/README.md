# @botlings/botport

Give a Botling a passport with a fixed-format booklet, issuer stamps and a downloadable 1080 × 1350 Character Poster. Built by Will Cunningham / WillsLab through agentic collaboration.

Install `@botlings/botport` alongside its peer `@botlings/core` (0.3.0 or later, below 1.0). The package exports ESM, TypeScript declarations, scoped CSS and six Latin WOFF2 families with their SIL Open Font Licenses. Consumers can supply their own fonts. Importing the JS works outside a browser.

```ts
import { mountBotport, toPublicBotport } from '@botlings/botport'
import '@botlings/botport/botport.css'

const result = toPublicBotport(input)
if (result.ok) {
  const book = mountBotport(container, result.value, {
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

`renderBotportCover` and `renderBotportMiniCover` return HTML/SVG markup. Wrap these standalone pieces in a `.botport` element for styling. For card export, call `exportShareCardPng(data)` before the share gesture. On success, create a File using `cardFilename(data.displayName)` and pass it to `sharePreparedFile(file)` on activation. Use `layoutShareCard` and `paintShareCard` to draw the same artwork into an existing canvas.

## Studio and persistence

Run `npm run dev` in the repository root. **Create Botport** opens a sheet with Cover, Bio and Card previews. Issue a callsign to open the booklet and export a backup. Change the Studio look or name and use **Edit Botport** to review the proposed update. The nav chip opens the owner menu. Visit `/?edit=botport` to open the sheet directly.

Standalone is the default. Set `VITE_BOTPORT=off` at build time to hide standalone entry points. A valid host preload before Studio bootstrap selects hosted mode on either build. The host authenticates its owner, validates registrar ownership and public suffixes, reserves full PIDs and atomically stores each write with its request-ID outcome. `resolveMode`, `makeDraft`, `hostedIntent` and `validateReply` implement the client side. An unconfirmed save reconciles through the same request ID.

Standalone uses `localWrite` with an expected snapshot, Web Locks or an IndexedDB writer transaction, and the `botlings:botport:v1` localStorage envelope. `readBackup` validates file size and UTF-8 before projecting an import. `backupBlob` exports the public identity. The playground prompts before replacing a saved bearer, keeps hosted imports in a separate read-only facsimile and offers raw recovery for unreadable local bytes.

The [build specification](../../docs/BOTPORT.md) defines the public schema, host interface, MRZ, save transitions, export geometry and browser acceptance matrix.
