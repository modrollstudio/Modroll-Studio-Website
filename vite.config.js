import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    // Fixed at build time: a visitor's clock in a later year would not match the prerendered page.
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
});
