FROM node:20-alpine

WORKDIR /app

COPY mcp/database-viewer/package.json ./
RUN npm install --production

COPY mcp/database-viewer/server.js ./

ENV NODE_ENV=production

CMD ["node", "server.js"]

