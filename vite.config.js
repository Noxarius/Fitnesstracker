import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Nur registrieren, nie von selbst neu laden: das würde mitten im Training stören
      injectRegister: 'script-defer',
      manifest: {
        name: 'Fitnesstracker',
        short_name: 'Fitness',
        description: 'Trainings, Übungen und Körperwerte erfassen',
        lang: 'de-CH',
        start_url: '/',
        display: 'standalone',
        background_color: '#0E0E0F',
        theme_color: '#0E0E0F',
        icons: [
          { src: '/icons/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Neue Version sofort aktivieren statt erst, wenn alle Tabs zu sind. Sichtbar wird sie beim nächsten Laden
        skipWaiting: true,
        // Schriften nur mit lateinischen Zeichen, Fotos erst beim Ansehen
        globPatterns: ['**/*.{js,css,html}', 'assets/*-latin-{wdth,wght}-*.woff2'],
        // Anmeldefenster von Firebase und Lizenztext nicht durch die App ersetzen
        navigateFallbackDenylist: [/^\/__\//, /\.txt$/],
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname.endsWith('.avif'),
            handler: 'CacheFirst',
            options: { cacheName: 'fotos', expiration: { maxEntries: 20 } },
          },
        ],
      },
    }),
  ],
  test: { include: ['tests/*.test.{ts,js}'] },
})
