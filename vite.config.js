// vite.config.js
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Solo se definen al correr detrás de Traefik (ver compose.dev.yml).
const devHost = process.env.DEV_HOST;
const hmrClientPort = Number(process.env.HMR_CLIENT_PORT) || undefined;

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages sirve el sitio bajo /mex-movie-db/; en dev se sirve en la raíz.
  base: command === 'build' || isPreview ? '/mex-movie-db/' : '/',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        peliculas: fileURLToPath(new URL('peliculas/index.html', import.meta.url)),
        series: fileURLToPath(new URL('series/index.html', import.meta.url)),
        personas: fileURLToPath(new URL('personas/index.html', import.meta.url)),
      },
    },
  },
  server: {
    allowedHosts: devHost ? [devHost] : [],
    hmr: hmrClientPort ? { clientPort: hmrClientPort } : undefined,
  },
}));
