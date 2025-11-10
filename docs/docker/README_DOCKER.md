# 🐳 Docker Setup - Guia Completo

## 📋 Visão Geral

Este projeto está completamente dockerizado com os seguintes serviços:

- **Backend API** (NestJS) - Porta 5000
- **Frontend** (Next.js) - Porta 2600  
- **PostgreSQL** - Porta 5432
- **MCPs** - Servidores Model Context Protocol

## 🚀 Início Rápido

### 1. Preparar Ambiente

```powershell
# Verificar Docker
docker --version
docker-compose --version

# Criar arquivo .env
Copy-Item env.example .env

# Editar .env e configurar variáveis
# Especialmente: DATABASE_URL, JWT_SECRET, CORS_ORIGIN
```

### 2. Iniciar Serviços

```powershell
# Script automatizado (recomendado)
.\scripts\docker-start-all.ps1

# Ou manualmente
docker-compose --profile dev --profile mcp up -d --build
```

### 3. Verificar Status

```powershell
# Ver status
docker-compose ps

# Ver logs
docker-compose logs -f

# Verificar serviços
.\scripts\check-docker-status.ps1
```

### 4. Testar

```powershell
# Backend
curl http://localhost:5000/api/health

# Frontend
curl http://localhost:2600

# Análise de frontend
.\scripts\test-frontend-endpoint.ps1
```

## 📊 Estrutura dos Serviços

### Backend (NestJS)
- **Container**: `rainers-mcp-hub-backend`
- **Porta**: `5000`
- **URL**: `http://localhost:5000`
- **Health**: `http://localhost:5000/api/health`
- **Swagger**: `http://localhost:5000/api/docs`

### Frontend (Next.js)
- **Container**: `rainers-mcp-hub-frontend`
- **Porta**: `2600`
- **URL**: `http://localhost:2600`
- **API Backend**: Configurado via `NEXT_PUBLIC_API_URL`

### PostgreSQL
- **Container**: `rainers-mcp-hub-postgres`
- **Porta**: `5432`
- **Host Interno**: `postgres` (para comunicação Docker)
- **Database**: `rainers_mcp_hub`

### MCPs
- **code-intelligence-mcp**: Análise de código e frontend
- **git-manager-mcp**: Operações Git
- **filesystem-manager-mcp**: Operações de arquivos
- **database-viewer-mcp**: Visualização de banco

## 🔧 Comandos Úteis

### Gerenciar Serviços

```powershell
# Iniciar
docker-compose --profile dev --profile mcp up -d

# Parar
docker-compose down

# Reiniciar
docker-compose restart

# Ver status
docker-compose ps
```

### Ver Logs

```powershell
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Reconstruir

```powershell
# Reconstruir tudo
docker-compose build --no-cache

# Reconstruir serviço específico
docker-compose build --no-cache backend
docker-compose build --no-cache frontend
```

### Executar Comandos

```powershell
# Backend
docker-compose exec backend sh
docker-compose exec backend npm run prisma:migrate

# Frontend
docker-compose exec frontend sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d rainers_mcp_hub
```

## 🧪 Testar Análise de Frontend

### Via Script

```powershell
.\scripts\test-frontend-endpoint.ps1
```

### Via API

```powershell
$body = @{
    url = "http://localhost:2600"
    waitForSelector = "body"
    captureScreenshot = $true
    checkAccessibility = $true
    checkPerformance = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/ai/analyze-frontend" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

## 🔍 Troubleshooting

### Problema: Serviço não inicia

```powershell
# Ver logs
docker-compose logs [nome-do-serviço]

# Verificar status
docker-compose ps

# Reiniciar
docker-compose restart [nome-do-serviço]
```

### Problema: Porta já em uso

```powershell
# Verificar portas
netstat -ano | findstr :5000
netstat -ano | findstr :2600
netstat -ano | findstr :5432

# Parar processo ou mudar porta
```

### Problema: Frontend não conecta ao backend

1. Verificar CORS no backend
2. Verificar `NEXT_PUBLIC_API_URL` no frontend
3. Verificar se backend está rodando
4. Verificar logs

### Problema: Build falha

```powershell
# Limpar cache
docker-compose build --no-cache

# Ver logs detalhados
docker-compose build --progress=plain
```

## 📚 Documentação Adicional

- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Detalhes técnicos
- [GUIA_COMPLETO_DOCKER.md](./GUIA_COMPLETO_DOCKER.md) - Guia completo
- [TESTE_PASSO_A_PASSO.md](./TESTE_PASSO_A_PASSO.md) - Testes passo a passo
- [COMANDOS_RAPIDOS.md](./COMANDOS_RAPIDOS.md) - Comandos rápidos

## 🎯 Profiles Disponíveis

### dev
Serviços de desenvolvimento:
- `backend` - API NestJS (hot-reload)
- `frontend` - Next.js
- `postgres` - PostgreSQL

### prod
Serviços de produção:
- `backend` - API NestJS (build otimizado)
- `frontend` - Next.js (build otimizado)
- `postgres` - PostgreSQL

### mcp
Servidores MCP:
- `code-intelligence-mcp`
- `git-manager-mcp`
- `filesystem-manager-mcp`
- `database-viewer-mcp`

### test
Serviços para testes:
- `test-runner` - Executor de testes E2E
- `postgres` - PostgreSQL

## 🔗 URLs

- **Backend API**: http://localhost:5000/api
- **Frontend**: http://localhost:2600
- **Swagger Docs**: http://localhost:5000/api/docs
- **Health Check**: http://localhost:5000/api/health

## ✅ Checklist

- [ ] Docker Desktop instalado e rodando
- [ ] Arquivo `.env` configurado
- [ ] Imagens construídas
- [ ] Serviços iniciados
- [ ] Backend respondendo
- [ ] Frontend respondendo
- [ ] Análise de frontend funcionando
- [ ] MCPs configurados

## 🎉 Pronto!

Se todos os testes passarem, o ecossistema está funcionando e pronto para uso!

