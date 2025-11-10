FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache git

COPY mcp/git-manager/package.json ./
RUN npm install --production

COPY mcp/git-manager/server.js ./

ENV NODE_ENV=production
ENV PROJECT_ROOT=/workspace

CMD ["node", "server.js"]

