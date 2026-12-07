# ---------- Etapa 1: dependencias de producción ----------
FROM node:22-alpine AS deps

WORKDIR /app

# Copiar solo los archivos de dependencias para aprovechar la caché de capas
COPY package*.json ./

# Instalar solamente dependencias necesarias para producción
RUN npm ci --omit=dev && npm cache clean --force

# ---------- Etapa 2: imagen final ----------
FROM node:22-alpine AS runtime

ENV NODE_ENV=production
WORKDIR /app

# Traer solo node_modules ya instalado (sin npm cache ni devDependencies) y el código
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Crear carpetas necesarias para archivos y logs
RUN mkdir -p uploads/documents uploads/licenses uploads/proofs uploads/tmp logs \
    && chown -R node:node /app

# Ejecutar con un usuario sin privilegios de administrador
USER node

# Puerto de la API
EXPOSE 8080

# Comprobar que la API esté respondiendo (y conectada a MongoDB)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://localhost:'+(process.env.PORT||8080)+'/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]