import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    // The previous version. The current page is public/index.html, copied as it is.
    rollupOptions: {
      input: 'classic/index.html',
      output: {
        manualChunks: {
          three: ['three'],
          vendor: ['gsap', 'lenis', 'react', 'react-dom'],
        },
      },
    },
  },
})
