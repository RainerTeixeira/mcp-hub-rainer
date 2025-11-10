FROM node:20-alpine

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache git

# Copiar arquivos do servidor MCP
COPY mcp/code-intelligence/package.json ./
COPY mcp/code-intelligence/server.js ./

# Instalar dependências
RUN npm install --production

# Variáveis de ambiente padrão
ENV NODE_ENV=production
ENV NEXT_PUBLIC_API_URL=http://backend:5000
ENV API_PREFIX=api

# O servidor MCP usa stdio, então não precisa expor porta
# Mas mantemos para possíveis extensões futuras
EXPOSE 8080

# Comando para iniciar o servidor MCP
CMD ["node", "server.js"]

