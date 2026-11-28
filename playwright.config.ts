import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 65000,
  workers: 1,
  use: {
    ...devices['Pixel 7'],
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: {
      executablePath: process.env.BROWSER_PATH,
      args: ['--enable-webgl', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
    },
  },
  webServer: process.env.PLAYWRIGHT_EXTERNAL_SERVER ? undefined : {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory out',
    port: 4173,
    reuseExistingServer: true,
  },
});
