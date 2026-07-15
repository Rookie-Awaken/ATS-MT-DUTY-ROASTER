import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for MT Duty Roster Automation System.
// Base is relative ('./') so the build can be served from any sub-path
// (useful when hosting the built /dist folder from a phone-local server
// or a simple static host, without needing an absolute domain root).
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true,
    port: 5173
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
