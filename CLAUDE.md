# CLAUDE.md — mex-movie-db

Antes de desplegar o tocar infraestructura, leer las instrucciones del servidor:
`/srv/INSTRUCCIONES/agents/DESPLIEGUE.md` en el VPS ruizam (contratos de `deploy.sh` y del workflow,
prohibiciones). Particularidades de esta app: `deploy/README.md`.

## Resumen del proyecto

- Sitio estático (películas, series y personas en tendencia) con la API de TMDB: JavaScript puro,
  Web Components y Vite multipágina. Producción: https://mexmdb.ruizam.dev
- Gestor de paquetes: **pnpm** (versión fijada en `packageManager`).
- Checks: `pnpm build` debe pasar antes de cualquier merge.

## Flujo de ramas

Sitio estático: **sin staging**. `feat-*`/`fix-*` desde `master` → PR → merge a `master` (despliega producción).
Sin commits directos en `master`.
