import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { webpArt } from './scripts/webp.ts';

export default defineConfig({
  plugins: [
    react(),
    webpArt('public/capys'),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: "Renata's Finder",
        short_name: 'TriApp',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#fbf8fa',
        theme_color: '#f08cb4',
        icons: ['192', '512'].map((size) => ({
          src: `/icons/icon-${size}.png`,
          sizes: `${size}x${size}`,
          type: 'image/png',
          purpose: 'any maskable',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,woff2}', 'icons/*.png'],
      },
    }),
  ],
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    css: false,
    env: { VITE_LOCK_PREMIUM: 'true' },
  },
});
