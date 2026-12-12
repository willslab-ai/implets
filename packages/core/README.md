# @implets/core

Zero-dependency 3D SVG Implets engine, WCAG palettes, spherical eye projection, gaze physics, versioned `v2:` DNA codec, and lazy-loaded accessory pack registry.

See the main repository at [github.com/willslab-ai/implets](https://github.com/willslab-ai/implets) and live playground at [willslab.ai/implets](https://willslab.ai/implets/).

```ts
import { impletFromSeed, renderImpletSvg } from '@implets/core'

const config = impletFromSeed('my-research-agent')
const svg = renderImpletSvg(config, { size: 128 })
```

## Studio accessories

The core entry includes 40 props. To render every Studio look, register the included 20-item pack before opening DNA.

```ts
import { registerPack, renderImpletSvg } from '@implets/core'
import { studioPack } from '@implets/core/studio-pack'

registerPack(studioPack)
const svg = renderImpletSvg('v2:orb:gloss:h=bob,t=beanie,b=@studio/fairy,c=14b8a6')
```

## License

MIT © Will Cunningham (WillsLab)
