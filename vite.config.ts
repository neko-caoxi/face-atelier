import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages 项目页地址为 https://<user>.github.io/face-atelier/
  base: '/face-atelier/',
  plugins: [react()],
  server: { port: 5173, host: '127.0.0.1' },
});
