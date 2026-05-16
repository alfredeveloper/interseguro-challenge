# ── Etapa 1: build ──────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Instalar dependencias primero (mejor cache de Docker)
COPY package*.json ./
RUN npm install

# Copiar el código y compilar
COPY . .
RUN npm run build -- --configuration production

# ── Etapa 2: servidor nginx ──────────────────────
FROM nginx:alpine
COPY --from=builder /app/dist/matrix-frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]