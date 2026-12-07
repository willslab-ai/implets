# @botlings/core

Zero-dependency 3D SVG Botlings engine, WCAG palettes, spherical eye projection, gaze physics, versioned `v1:` DNA codec, and lazy-loaded accessory pack registry.

See the main repository at [github.com/willslab-ai/botlings](https://github.com/willslab-ai/botlings) and live playground at [willslab.ai/botlings](https://willslab.ai/botlings/).

```ts
import { botlingFromSeed, renderBotlingSvg } from '@botlings/core'

const config = botlingFromSeed('my-research-agent')
const svg = renderBotlingSvg(config, { size: 128 })
```

## License

MIT © Will Cunningham (WillsLab)
