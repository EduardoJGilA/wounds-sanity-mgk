import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    outDir: 'dist', emptyOutDir: true, minify: false,
    lib: { entry: 'src/index.js', formats: ['es'], fileName: () => 'wounds-sanity-mgk.js' },
    rollupOptions: { output: { assetFileNames: a => a.names?.[0]?.endsWith('.css') ? 'wounds-sanity-mgk.css' : '[name][extname]' } }
  }
});
