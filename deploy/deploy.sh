#!/usr/bin/env bash
# Despliegue de mex-movie-db (producción; sitio estático sin staging).
# Lo ejecuta CI en el servidor como "deploy". Rollback manual:
#   cd /srv/apps/mex-movie-db && IMAGE_TAG=<tag anterior> ./deploy.sh
set -Eeuo pipefail

cd "$(dirname "$(readlink -f "$0")")"

REPO_SOURCE="https://github.com/ruizamdev/mex-movie-db"
COMPOSE=(docker compose --env-file .env -f docker-compose.yml)

log() { printf '[deploy %s] %s\n' "$(date -u +%H:%M:%S)" "$*"; }
die() { log "ERROR: $*"; exit 1; }

# 1. Validaciones y lock
[[ -f .env ]] || die "No existe .env en $(pwd)"
IMAGE_TAG="${IMAGE_TAG:-}"
[[ "$IMAGE_TAG" =~ ^[0-9a-f]{12}$ ]] || die "IMAGE_TAG inválido: '${IMAGE_TAG}' (se espera el SHA corto de 12 caracteres)"

exec 9>.deploy.lock
flock -n 9 || die "Hay otro despliegue en curso en $(pwd)"

PREV_TAG="$(grep -E '^IMAGE_TAG=' .env | tail -n1 | cut -d= -f2- || true)"
export IMAGE_TAG
log "Desplegando ${IMAGE_TAG} en $(pwd) (anterior: ${PREV_TAG:-ninguno})"

# 2. Configuración e imagen (sin base de datos ni migraciones)
"${COMPOSE[@]}" config -q
"${COMPOSE[@]}" pull --quiet

# 3. Levantar y esperar healthcheck; rollback si falla
log "Levantando servicio"
if ! "${COMPOSE[@]}" up -d --remove-orphans --wait --wait-timeout 60; then
  log "El healthcheck falló. Últimos logs:"
  "${COMPOSE[@]}" logs --tail 80 web || true
  if [[ -n "$PREV_TAG" && "$PREV_TAG" != "$IMAGE_TAG" ]]; then
    log "Rollback a ${PREV_TAG}"
    IMAGE_TAG="$PREV_TAG" "${COMPOSE[@]}" up -d --remove-orphans --wait --wait-timeout 60 \
      || log "El rollback tampoco quedó sano; revisar a mano"
  fi
  die "Despliegue de ${IMAGE_TAG} fallido"
fi

# 4. Persistir tag e historial
if grep -qE '^IMAGE_TAG=' .env; then
  sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=${IMAGE_TAG}/" .env
else
  printf '\nIMAGE_TAG=%s\n' "$IMAGE_TAG" >> .env
fi
printf '%s\t%s\t%s\t%s\n' "$(date -u +%FT%TZ)" "$IMAGE_TAG" "${PREV_TAG:--}" "${DEPLOYED_BY:-manual}" >> .deploy-history

# 5. Limpiar imágenes viejas solo de esta app (las que usan contenedores no se borran)
docker image prune -af --filter "label=org.opencontainers.image.source=${REPO_SOURCE}" >/dev/null || true

"${COMPOSE[@]}" ps
log "OK: ${IMAGE_TAG} desplegado"
