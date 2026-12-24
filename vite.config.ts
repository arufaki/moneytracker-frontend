import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const networkOnlyPaths = /\/(?:api|auth)\/|\/ping(?:\?|$)/
const networkOnlyMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    VitePWA({
      // Versi baru aktif dan memuat ulang aplikasi secara otomatis,
      // sehingga PWA terpasang tidak tertinggal di bundle lama.
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: {
        name: 'Money Tracker AI',
        short_name: 'MoneyTracker',
        description:
          'Catat transaksi, pantau saldo, dan pahami pengeluaran dalam satu tempat.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f8f9ff',
        theme_color: '#8a6be0',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      pwaAssets: {
        preset: {
          transparent: {
            sizes: [64, 192, 512],
            favicons: [[48, 'favicon.ico']],
            padding: 0,
            resizeOptions: { fit: 'contain', background: '#8a6be0' },
          },
          maskable: {
            sizes: [512],
            padding: 0,
            resizeOptions: { fit: 'contain', background: '#8a6be0' },
          },
          apple: {
            sizes: [180],
            padding: 0,
            resizeOptions: { fit: 'contain', background: '#8a6be0' },
          },
        },
        image: 'public/pwa-icon.svg',
        htmlPreset: '2023',
        includeHtmlHeadLinks: true,
        // theme-color ditulis manual di index.html agar tidak dobel.
        injectThemeColor: false,
      },
      workbox: {
        // Hanya app shell dan aset statis kecil. Hero image besar tidak
        // diperlukan untuk membuka aplikasi dan tidak ikut di-precache.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        globIgnores: ['**/hero-banner-*.png', '**/icons.svg', '**/manifest.webmanifest', '**/*.map'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/auth\//, /^\/ping$/],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: networkOnlyMethods.map((method) => ({
          urlPattern: networkOnlyPaths,
          handler: 'NetworkOnly' as const,
          method,
        })),
      },
    }),
  ],
})
