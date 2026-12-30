import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: 5173,
      // Same-origin API in development: /api -> gateway (no CORS needed).
      proxy: { '/api': { target: env.GATEWAY_URL || 'http://localhost:8080', changeOrigin: false } },
    },
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: { manualChunks: { tiptap: ['@tiptap/vue-3', '@tiptap/starter-kit'] } },
      },
    },
  }
})
