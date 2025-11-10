# Stage de desenvolvimento para testes
FROM node:18-alpine as development

# Instalar OpenSSL, curl, wget e outras bibliotecas necessárias
RUN apk add --no-cache openssl libc6-compat curl wget

# Instalar Playwright e dependências
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

COPY . .

RUN npx prisma generate

# Configurar Playwright para usar Chromium do sistema
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
ENV PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Expor porta do backend (sempre 5000)
EXPOSE 5000

# Porta do backend sempre 5000
ENV PORT=5000

CMD ["npm", "run", "start:dev"]

# Stage de produção
FROM node:18-alpine as production

# Instalar OpenSSL, curl, wget e outras bibliotecas necessárias
RUN apk add --no-cache openssl libc6-compat curl wget

# Instalar Playwright e dependências
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --production

COPY . .

RUN npx prisma generate
RUN npm run build

# Configurar Playwright para usar Chromium do sistema
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
ENV PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Expor porta do backend (sempre 5000)
EXPOSE 5000

# Porta do backend sempre 5000
ENV PORT=5000

CMD ["node", "dist/main"]

