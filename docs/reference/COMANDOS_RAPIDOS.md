# ⚡ Comandos Rápidos - MCP Hub Rainer

Guia de referência rápida com os comandos mais usados.

---

## 🚀 Início Rápido

```bash
# Setup inicial completo
npm install
cd knowledge-management-frontend && npm install && cd ..
cp .env.example .env
npm run docker:dev
```

---

## 💻 Desenvolvimento

### Iniciar Aplicação

```bash
# Backend + Frontend + Database (Docker)
npm run docker:dev

# Apenas Backend (local)
npm run start:dev

# Apenas Frontend (local)
cd knowledge-management-frontend && npm run dev

# Com debug
npm run start:debug
```

### Parar Aplicação

```bash
# Parar todos os containers
npm run docker:down

# Parar e remover volumes
docker-compose down -v
```

---

## 🗄️ Database

```bash
# Gerar Prisma Client
npm run prisma:generate

# Criar migration
npm run prisma:migrate

# Deploy migrations (produção)
npm run db:migrate

# Abrir Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed

# Reset database (CUIDADO!)
npm run db:reset
```

---

## 🧪 Testes

```bash
# Todos os testes
npm run test:all

# Apenas testes unitários
npm run test:unit

# Apenas testes de integração
npm run test:integration

# Apenas testes E2E
npm run test:e2e

# Com coverage
npm run test:cov

# Watch mode
npm run test:watch
```

---

## 🎨 Qualidade de Código

```bash
# Lint (com fix)
npm run lint

# Lint (apenas verificar)
npm run lint:check

# Format (com fix)
npm run format

# Format (apenas verificar)
npm run format:check

# Type check
npm run type-check

# Validar tudo
npm run validate
```

---

## 🔒 Segurança

```bash
# Audit de dependências
npm run security:audit

# Fix vulnerabilidades
npm run security:fix

# Snyk test
snyk test

# Trivy scan
trivy fs .
```

---

## 🐳 Docker

```bash
# Ambiente de desenvolvimento
npm run docker:dev

# Ambiente de produção
npm run docker:prod

# Stack de monitoramento
npm run docker:monitoring

# Parar todos
npm run docker:down

# Ver logs
npm run docker:logs
```

---

## 📊 Monitoramento

```bash
# Iniciar stack
npm run docker:monitoring

# Acessar:
# Grafana: http://localhost:3000 (admin/admin)
# Prometheus: http://localhost:9090
```

---

## 🔗 Links Rápidos

- **Frontend**: http://localhost:2600
- **Backend**: http://localhost:5000/api
- **Swagger**: http://localhost:5000/api/docs
- **Grafana**: http://localhost:3000
- **Prometheus**: http://localhost:9090

---

## Reconstruir

```powershell
# Reconstruir tudo
docker-compose build --no-cache

# Reconstruir serviço específico
docker-compose build --no-cache backend
docker-compose build --no-cache frontend
```

## Executar Comandos

```powershell
# Backend
docker-compose exec backend sh
docker-compose exec backend npm run prisma:migrate

# Frontend
docker-compose exec frontend sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d rainers_mcp_hub
```

## URLs

- Backend: http://localhost:5000/api
- Frontend: http://localhost:2600
- Swagger: http://localhost:5000/api/docs
- Health: http://localhost:5000/api/health
