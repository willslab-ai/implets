# @implets/core

Zero-dependency 3D SVG Implets engine, WCAG palettes, spherical eye projection, gaze physics, versioned `v1:` DNA codec, and lazy-loaded accessory pack registry.

See the main repository at [github.com/willslab-ai/implets](https://github.com/willslab-ai/implets) and live playground at [willslab.ai/implets](https://willslab.ai/implets/).

```ts
import { impletFromSeed, renderImpletSvg } from '@implets/core'

const config = impletFromSeed('my-research-agent')
const svg = renderImpletSvg(config, { size: 128 })
```

## License

MIT © Will Cunningham (WillsLab)
