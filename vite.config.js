import { defineConfig } from 'vite';

// base relativo: el build funciona servido desde cualquier subdirectorio.
export default defineConfig({
  base: './',
  build: {
    // 'assets/' queda para los archivos de public/; el bundle va aparte.
    assetsDir: 'bundle',
    // Phaser minificado pesa ~1.2 MB; va en su propio chunk con hash.
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/phaser')) return 'phaser';
        },
      },
    },
  },
});
