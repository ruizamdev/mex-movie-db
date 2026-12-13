# Despliegue — mex-movie-db

Sigue `/srv/INSTRUCCIONES/agents/DESPLIEGUE.md` (VPS ruizam), con la excepción de los sitios estáticos:
**no hay staging; un push a `master` despliega directo a producción.**

| Ambiente | Dominio | Carpeta en el servidor | Contenedor |
| --- | --- | --- | --- |
| producción | https://mexmdb.ruizam.dev | `/srv/apps/mex-movie-db` | `mexmdb-web` |

- Imagen: `ghcr.io/ruizamdev/mex-movie-db-web:<sha12>` (y `:latest`). Build multi-stage: Vite → nginx sin root
  (`nginxinc/nginx-unprivileged`, puerto 8080). Contenedor de solo lectura, sin capabilities, `mem_limit: 64m`.
- `GET /health` → `{"status":"ok","version":"<sha12>"}`; lo usan el healthcheck y la verificación pública de CI.
- La API key de TMDB es pública y va en el bundle (`src/constants.mjs`); el `.env` no tiene secretos.
- Espejo opcional en GitHub Pages: `pnpm run deploy` (compila con `--base=/mex-movie-db/`).

## Flujo

`feat-*` / `fix-*` → PR a `master` (CI: build + imagen sin publicar) → merge → CI publica la imagen y ejecuta
`deploy.sh` en el servidor → verificación de `/health` con la versión desplegada.

Rollback: `cd /srv/apps/mex-movie-db && IMAGE_TAG=<tag anterior> ./deploy.sh` (historial en `.deploy-history`).

## Configuración

- GitHub → Environments → `production`: secrets `VPS_HOST`, `VPS_USER=deploy`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`;
  variables `APP_DIR=/srv/apps/mex-movie-db`, `PUBLIC_URL=https://mexmdb.ruizam.dev`.
- Servidor: `/srv/apps/mex-movie-db/.env` desde `deploy/.env.example` (chmod 600, dueño `deploy`).
- DNS: `mexmdb.ruizam.dev` → registro A a la IP del VPS (DNS only).
