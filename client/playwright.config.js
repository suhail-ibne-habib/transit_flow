import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Seeded admin credentials live in server/.env (same as smoke-api).
dotenv.config({ path: path.resolve(__dirname, '../server/.env') })
dotenv.config({ path: path.resolve(__dirname, '../server/.env.example') })

const CLIENT_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
const API_URL = process.env.PLAYWRIGHT_API_URL || 'http://localhost:5000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: CLIENT_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      name: 'api',
      command: 'npm run start',
      cwd: path.resolve(__dirname, '../server'),
      url: `${API_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      name: 'vite',
      command: 'npm run dev',
      url: CLIENT_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
