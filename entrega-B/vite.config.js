import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Susuerte · Servicios y puntos de venta',
        short_name: 'Susuerte',
        description: 'Todo lo que puedes hacer en un punto Susuerte y cuál te queda más cerca.',
        lang: 'es-CO',
        theme_color: '#1D3A8F',
        background_color: '#F4F6FB',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell: precached on first visit so repeat visits load instantly and work offline.
        globPatterns: ['**/*.{js,css,html,woff2,webp,png,svg}'],
        // Data: served from cache immediately, refreshed in the background.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/data/') && url.pathname.endsWith('.json'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'susuerte-data' },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
})
