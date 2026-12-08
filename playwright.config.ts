import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests/passport',
  workers: 2,
  timeout: 60000,
  expect: { timeout: 7000 },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ],
  use: { baseURL: 'http://127.0.0.1:42818', viewport: { width: 1280, height: 800 } },
  webServer: {
    command: 'node tests/passport/server.mjs',
    url: 'http://127.0.0.1:42818/fixture.html',
    reuseExistingServer: false
  }
})
