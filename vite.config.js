// vite.config.js
import { defineConfig } from 'vite';

// Solo se definen al correr detrás de Traefik (ver compose.dev.yml).
const devHost = process.env.DEV_HOST;
const hmrClientPort = Number(process.env.HMR_CLIENT_PORT) || undefined;

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages sirve el sitio bajo /mex-movie-db/; en dev se sirve en la raíz.
  base: command === 'build' || isPreview ? '/mex-movie-db/' : '/',
  server: {
    allowedHosts: devHost ? [devHost] : [],
    hmr: hmrClientPort ? { clientPort: hmrClientPort } : undefined,
  },
}));
