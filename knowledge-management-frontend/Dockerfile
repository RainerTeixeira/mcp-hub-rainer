# ============================================================================
# Dockerfile para Frontend Next.js
# ============================================================================
# Build otimizado para produção
# ============================================================================

FROM node:25-alpine AS base

# Instalar dependências do sistema
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Stage 1: Instalar dependências
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# Stage 2: Build da aplicação
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variáveis de ambiente para build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Argumento para porta do frontend (padrão: 2600)
ARG FRONTEND_PORT=2600

# Build da aplicação Next.js
RUN npm run build

# Stage 3: Produção
FROM base AS runner

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Criar usuário não-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar arquivos necessários
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs


# Definir permissões
RUN chown -R nextjs:nodejs /app

USER nextjs

# Argumento para porta do frontend (recebido do build arg ou padrão 2600)
ARG FRONTEND_PORT=2600

# Expor porta do frontend (sempre 2600)
EXPOSE ${FRONTEND_PORT}

# Variáveis de ambiente padrão
# PORT será definida pelo docker-compose via .env.local (PORT=2600)
# Não definir PORT aqui para que seja lida do .env.local em runtime
ENV HOSTNAME="0.0.0.0"
ENV NODE_ENV=production

# Comando para iniciar
# Next.js lerá a variável PORT do ambiente (definida no .env.local pelo docker-compose)
CMD ["npm", "run", "start"]

