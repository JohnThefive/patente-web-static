# ==============================================================================
# Dockerfile Frontend — Patente_web (React + Vite + Nginx Unprivileged Multi-stage)
# ==============================================================================

# Estágio 1: Build da aplicação React/Vite com Node.js
FROM node:25-alpine AS builder

WORKDIR /app

# Instala dependências aproveitando o cache de camadas do Docker
COPY package.json package-lock.json ./
RUN npm ci

# Copia o código-fonte e gera o build estático de produção (com SRI e CSP estrita)
COPY . .
RUN npm run build

# Estágio 2: Imagem leve de produção com Nginx Alpine sem privilégios de root (UID 101)
FROM nginxinc/nginx-unprivileged:alpine

# Substitui a configuração padrão do Nginx pela configuração endurecida (porta 8080)
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx security-headers.inc /etc/nginx/conf.d/security-headers.inc

# Copia os arquivos estáticos compilados do estágio 1
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
