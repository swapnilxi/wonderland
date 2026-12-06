import { defineConfig, devices } from '@playwright/test';

const port=Number(process.env.PLAYWRIGHT_PORT||4173);
export default defineConfig({
  testDir: './tests',
  timeout: 65000,
  workers: 1,
  use: {baseURL: 'http://127.0.0.1:'+port},
  projects: [
    {name:'Android Chromium', use:{
      ...devices['Pixel 7'],
      launchOptions:{
        executablePath:process.env.BROWSER_PATH,
        args:['--enable-webgl','--enable-unsafe-swiftshader','--use-angle=swiftshader'],
      },
    }},
    {name:'iPhone WebKit', grep:/treasure adventure|shared configuration|dinner menu and eating|map and journey teleport|grand parade acts|cinema decodes|sound-restricted|table collision/, use:{
      ...devices['iPhone 13'],
    }},
  ],
  webServer: process.env.PLAYWRIGHT_EXTERNAL_SERVER ? undefined : {
    command: process.env.PLAYWRIGHT_DIRECTORY?'python3 -m http.server '+port+' --bind 127.0.0.1 --directory '+process.env.PLAYWRIGHT_DIRECTORY:'npm run start -- --hostname 127.0.0.1 --port '+port,
    port,
    reuseExistingServer: true,
  },
});
