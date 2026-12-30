import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { VitePWA } from 'vite-plugin-pwa';

// Installable app for the hosted site. Supabase requests are cross-origin and are never cached.
const pwa = () => VitePWA({
  registerType: 'autoUpdate',
  includeAssets: ['icon.svg', 'apple-touch-icon.png'],
  workbox: { globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp}'], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024 },
  manifest: {
    name: 'RentSphere', short_name: 'RentSphere', description: 'Property rental and tenant management',
    theme_color: '#0f2a4a', background_color: '#f8fafc', display: 'standalone', start_url: '/',
    icons: [
      { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
});

// `npm run build:preview` produces one self-contained demo HTML file.
export default defineConfig(({ mode }) => {
  const single = !!process.env.VITE_SINGLEFILE;
  return {
    plugins: [react(), single ? viteSingleFile() : pwa()],
    envDir: single ? 'scripts' : '.',
    build: single ? { outDir: 'dist-preview' } : {},
    test: { environment: 'node' },
  };
});
