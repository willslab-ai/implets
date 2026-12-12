# Contributing to Implets

Thanks for helping Implets grow. Here are the best ways to pitch in.

## 1. Build an accessory pack

Accessory packs are the easiest way to add something new without touching the core budget. A pack registers items for one of the 12 layers in `IMPLET_CATALOG` and adds **0 bytes** to `@implets/core`.

```ts
import { registerPack } from '@implets/core'

registerPack({
  id: 'holidays',
  name: 'Holidays',
  items: [
    {
      id: 'santa',
      slot: 'topper',
      label: 'Santa Hat',
      draw: ({ metrics }, palette) => ({ front: `<circle cx="22" cy="${metrics.crownY}" r="4" fill="${palette.mid}"/>` })
    }
  ]
})
// DNA strings like `t=@holidays/santa` now render.
```

Good packs:
- use the provided `anchors` so items sit correctly on all 12 body shapes
- use `palette` colors so items shade with the Implet's 3D lighting
- look right at 32 px and at 300 px

Open an issue with the **Accessory request** template to talk through an idea first, or send a pull request with a preview screenshot.

## 2. Report a bug

Use the **Bug report** template. A DNA string is the fastest way to share the exact Implet you saw. Copy it from the Studio.

## 3. Show off your Implet

Made an Implet you love, or put one in your app? Open a **Show off your Implet** issue with its DNA string or a link. Favorites may join the README cast.

## Development

```bash
npm install
npm run dev        # Implet Studio at localhost
npm test
npm run typecheck
npm run build
npm run check:size # core must stay within 25 kB gzipped
```

Before opening a pull request, run all five commands. Keep `@implets/core` free of runtime dependencies and host-app coupling, and treat DNA strings and render options as untrusted input. See [AGENTS.md](AGENTS.md) for the full project principles.

## Code of conduct

Be kind, be specific, and assume good intent.
