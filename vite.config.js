import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Split the always-needed vendors so they cache across deploys.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          // Charts (recharts, d3) and PDF rendering (pdfjs) are NOT named here
          // on purpose: they are reached only through lazy imports (the
          // signed-in screens, the copy viewer), so the bundler gives them
          // their own lazy chunks. Naming them made the bundler park a shared
          // helper inside them, and the homepage then preloaded ~820 kB of
          // charts and PDF code it never runs.
          if (id.includes('@supabase')) return 'supabase'
          if (id.includes('lucide-react')) return 'icons'
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'react'
        },
      },
    },
    chunkSizeWarningLimit: 700,
    sourcemap: false,
  },
  server: {
    port: 5173,
  },
})
