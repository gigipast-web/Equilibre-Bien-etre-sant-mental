import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'robots.txt',
          'privacy.html',
          'terms.html',
          'screenshots/mobile-home.png',
          'screenshots/mobile-relax.png',
          'screenshots/desktop-wide.png',
        ],
        manifest: {
          id: '/',
          name: 'Équilibre - Santé & Bien-être Mental',
          short_name: 'Équilibre',
          description:
            "Application mobile de santé mentale et bien-être : suivi des émotions, relaxation, journal sécurisé, assistant IA bienveillant et soutien d'urgence.",
          lang: 'fr',
          dir: 'ltr',
          theme_color: '#FFF9F2',
          background_color: '#FFF9F2',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          categories: ['health', 'lifestyle'],
          prefer_related_applications: false,
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: "Suivi d'humeur",
              short_name: 'Humeur',
              description: "Enregistrer votre humeur du jour",
              url: '/?tab=mood',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Respiration & Détente',
              short_name: 'Détente',
              description: 'Démarrer un exercice de respiration apaisant',
              url: '/?tab=relaxation',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Journal intime',
              short_name: 'Journal',
              description: 'Écrire dans votre journal sécurisé',
              url: '/?tab=journal',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Parler à Équilibre',
              short_name: 'Assistant',
              description: "Discuter avec l'assistant bienveillant",
              url: '/?tab=chat',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
          screenshots: [
            {
              src: '/screenshots/mobile-home.png',
              sizes: '1080x1920',
              type: 'image/png',
              form_factor: 'narrow',
              label: "Écran d'accueil Équilibre avec suivi d'humeur et compagnon IA",
            },
            {
              src: '/screenshots/mobile-relax.png',
              sizes: '1080x1920',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Respiration guidée 4-7-8 et ambiances sonores apaisantes',
            },
            {
              src: '/screenshots/desktop-wide.png',
              sizes: '1280x720',
              type: 'image/png',
              form_factor: 'wide',
              label: "Vue complète d'Équilibre — Santé & Bien-être Mental",
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/live/,
            /^\/\.netlify\//,
            /^\/\.well-known\//,
            /^\/privacy\.html$/,
            /^\/terms\.html$/,
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
