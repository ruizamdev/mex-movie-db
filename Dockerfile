# Imagen de producción de mex-movie-db: build estático con Vite servido por nginx sin root.

# --- Build ---
FROM node:22.22.0-alpine3.23 AS build
WORKDIR /app
RUN npm install -g pnpm@12.21.0 --no-fund --no-audit --loglevel=error
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# --- Runtime ---
FROM nginxinc/nginx-unprivileged:1.30.6-alpine
ARG GIT_SHA=dev
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# /health responde con la versión desplegada (CI la verifica tras cada despliegue)
RUN sed -i "s/__VERSION__/${GIT_SHA}/" /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
LABEL org.opencontainers.image.source="https://github.com/ruizamdev/mex-movie-db"
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health >/dev/null || exit 1
