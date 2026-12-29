import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://127.0.0.1:4321', channel: process.env.CHROME ? 'chrome' : undefined },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 960 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: process.env.WRANGLER
      ? "npm run build && npx wrangler dev --local --port 4321"
      : "node src/dev.js",
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI && !process.env.WRANGLER,
  },
})
