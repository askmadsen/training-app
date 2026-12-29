import { readFileSync } from 'node:fs';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

export default defineConfig({
  base: process.env.BASE_PATH || '/', // set by the GitHub Pages workflow to "/<repo-name>/"
  define: { __VERSION__: JSON.stringify(version) },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
  plugins: [
    svelte(),
    VitePWA({
      // A new version waits until the app has been closed, so nothing reloads in the middle of a workout.
      registerType: 'prompt',
      injectRegister: 'script-defer',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024, navigateFallback: 'index.html', ignoreURLParametersMatching: [/.*/] },
      manifest: {
        name: 'Training App', short_name: 'Training', description: 'Your strength, your running and your stretching in one place.', lang: 'en',
        theme_color: '#15181d', background_color: '#15181d', display: 'standalone', orientation: 'any', start_url: '.', scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
