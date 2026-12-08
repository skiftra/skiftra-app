import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from GitHub Pages at https://skiftra.github.io/skiftra-app/
export default defineConfig({
  base: '/skiftra-app/',
  plugins: [react()],
});
