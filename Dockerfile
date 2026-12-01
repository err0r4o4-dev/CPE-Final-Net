# syntax=docker/dockerfile:1.7

# ---- Build stage ----
FROM node:20.18.1-alpine3.20 AS build
WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts: the app needs no install scripts (dev-only native canvas is skipped)
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# ---- Runtime stage ----
FROM nginx:1.27.3-alpine3.20 AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# Documents are NOT baked in. Mount authorized PDFs at runtime:
#   -v /srv/cpe330-materials:/usr/share/nginx/html/materials:ro
RUN mkdir -p /usr/share/nginx/html/materials
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
