FROM node:20-alpine

WORKDIR /app

COPY mcp/filesystem-manager/package.json ./
RUN npm install --production

COPY mcp/filesystem-manager/server.js ./

ENV NODE_ENV=production
ENV PROJECT_ROOT=/workspace

CMD ["node", "server.js"]

