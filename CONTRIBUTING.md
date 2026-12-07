# Contributing to Botlings

Thanks for helping Botlings grow. Here are the best ways to pitch in.

## 1. Build an accessory pack

Accessory packs are the easiest way to add something new without touching the core budget. A pack registers items for a slot (`topper`, `glasses`, `neck` or `flair`) and adds **0 bytes** to `@botlings/core`.

```ts
import { registerPack } from '@botlings/core'

registerPack({
  id: 'holidays',
  name: 'Holidays',
  items: [
    {
      id: 'santa',
      slot: 'topper',
      label: 'Santa Hat',
      draw: (anchors, palette, acc) => `<path d="..." fill="${palette.base}" />`
    }
  ]
})
// DNA strings like `t=@holidays/santa` now render.
```

Good packs:
- use the provided `anchors` so items sit correctly on all 12 body shapes
- use `palette` colors so items shade with the Botling's 3D lighting
- look right at 32 px and at 300 px

Open an issue with the **Accessory request** template to talk through an idea first, or send a pull request with a preview screenshot.

## 2. Report a bug

Use the **Bug report** template. A DNA string is the fastest way to share the exact Botling you saw. Copy it from the Studio.

## 3. Show off your Botling

Made a Botling you love, or put one in your app? Open a **Show off your Botling** issue with its DNA string or a link. Favorites may join the README cast.

## Development

```bash
npm install
npm run dev        # Botling Studio at localhost
npm test
npm run typecheck
npm run build
npm run check:size # core must stay within 22 kB gzipped
```

Before opening a pull request, run all five commands. Keep `@botlings/core` free of runtime dependencies and host-app coupling, and treat DNA strings and render options as untrusted input. See [AGENTS.md](AGENTS.md) for the full project principles.

## Code of conduct

Be kind, be specific, and assume good intent.
