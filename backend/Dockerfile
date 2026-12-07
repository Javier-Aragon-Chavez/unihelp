FROM node:20-alpine

WORKDIR /app

# OpenSSL: requerido por los motores de Prisma en Alpine
RUN apk add --no-cache openssl

# Copiar archivos de dependencias primero para caché de capas
COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

# Generar cliente de Prisma
RUN npx prisma generate

# Copiar el resto del código
COPY . .

# Compilar TypeScript
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]