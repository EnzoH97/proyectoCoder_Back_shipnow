FROM node:22-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar solamente dependencias necesarias para producción
RUN npm ci --omit=dev

# Copiar el código de la aplicación
COPY src ./src

# Crear carpetas necesarias para archivos y logs
RUN mkdir -p uploads/documents uploads/licenses uploads/proofs uploads/tmp logs \
    && chown -R node:node /app

# Ejecutar con un usuario sin privilegios de administrador
USER node

# Puerto de la API
EXPOSE 8080

# Comprobar que la API esté respondiendo
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://localhost:'+(process.env.PORT||8080)+'/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]
