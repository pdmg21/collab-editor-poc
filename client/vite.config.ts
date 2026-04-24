import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      // Redirect Node.js built-ins to browser-compatible npm polyfills
      events: 'events',
      util: 'util',
    },
  },
  optimizeDeps: {
    include: [
      'sharedb/lib/client',
      'rich-text',
      'reconnecting-websocket',
      'events',
      'util',
    ],
  },
});
