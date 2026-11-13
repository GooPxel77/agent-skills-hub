import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Custom domain (205055.xyz) → "/"
  // Without custom domain on GitHub Pages → "/My-Skills-Hub/"
  base: "/",
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('@supabase')) return 'vendor-supabase';
          if (id.includes('react-router') || id.includes('/react/') || id.includes('/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('@remixicon')) return 'vendor-icons';
        },
      },
    },
  },
  // Opt-in local UI preview uses the published CDN snapshot, never Supabase.
  preview: {
    proxy: process.env.PREVIEW_PUBLISHED_DATA === '1' ? {
      '/data/': { target: 'https://205055.xyz', changeOrigin: true },
    } : undefined,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
    },
    watch: {
      // Exclude dist/ from file watching — prevents hang when dist/ has thousands of subdirs
      ignored: ['**/dist/**', '**/node_modules/**'],
    },
  },
})
