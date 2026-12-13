// vite.config.js
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Solo se definen al correr detrás de Traefik (ver compose.dev.yml).
const devHost = process.env.DEV_HOST;
const hmrClientPort = Number(process.env.HMR_CLIENT_PORT) || undefined;

export default defineConfig(() => ({
  // El sitio se sirve en la raíz (mexmdb.ruizam.dev). El espejo de GitHub Pages
  // vive bajo /mex-movie-db/ y se compila con `vite build --base=/mex-movie-db/` (script predeploy).
  base: '/',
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
