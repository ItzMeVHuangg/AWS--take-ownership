import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 60000,
  use: {
    channel: 'chrome',
    baseURL: 'http://localhost:5183',
  },
  webServer: [
    {
      command: 'uv run python -m backend.seed && uv run uvicorn backend.app.main:app --port 8010',
      port: 8010,
      reuseExistingServer: false,
      timeout: 30000,
      env: { TO_DB_PATH: 'data/e2e.db' },
    },
    {
      command: 'npm --workspace frontend run dev -- --port 5183 --strictPort',
      port: 5183,
      reuseExistingServer: false,
      timeout: 30000,
      env: { VITE_API_TARGET: 'http://127.0.0.1:8010' },
    },
  ],
})
