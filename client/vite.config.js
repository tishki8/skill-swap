import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // WHY a proxy: the browser only talks to the Vite server, which forwards
      // /api to Express. Same origin, so no CORS setup is needed.
      proxy: { '/api': env.API_PROXY_TARGET || 'http://localhost:5000' },
    },
  };
});
