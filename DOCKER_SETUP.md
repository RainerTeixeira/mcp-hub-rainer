# 🐳 Guia Completo - Docker Setup

## 📋 Visão Geral

Este projeto está configurado para rodar completamente no Docker com os seguintes serviços:

- **PostgreSQL** (porta 5432) - Banco de dados
- **Backend API** (porta 5000) - API NestJS
- **Frontend** (porta 2600) - Next.js
- **MCPs** - Servidores Model Context Protocol (code-intelligence, git-manager, filesystem, database-viewer)

## 🚀 Início Rápido

### 1. Pré-requisitos

- Docker Desktop instalado e rodando
- Docker Compose instalado
- Arquivo `.env` configurado (copie de `env.example`)

### 2. Iniciar Todos os Serviços

```powershell
# Executar script de inicialização
.\scripts\docker-start-all.ps1

# Ou manualmente
docker-compose --profile dev --profile mcp up -d --build
```

### 3. Verificar Status

```powershell
# Ver status dos containers
docker-compose ps

# Ver logs
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### 4. Testar Serviços

```powershell
# Executar script de teste
.\scripts\docker-test.ps1

# Ou testar manualmente
# Backend
curl http://localhost:5000/api/health

# Frontend
curl http://localhost:2600
```

## 📊 Estrutura de Serviços

### Backend (NestJS)
- **Container**: `rainers-mcp-hub-backend`
- **Porta**: `5000`
- **URL**: `http://localhost:5000`
- **API Docs**: `http://localhost:5000/api/docs`
- **Health**: `http://localhost:5000/api/health`

### Frontend (Next.js)
- **Container**: `rainers-mcp-hub-frontend`
- **Porta**: `2600`
- **URL**: `http://localhost:2600`

### PostgreSQL
- **Container**: `rainers-mcp-hub-postgres`
- **Porta**: `5432`
- **Host interno**: `postgres` (para comunicação entre containers)

### MCPs
- **code-intelligence**: `rainers-code-intelligence-mcp`
- **git-manager**: `rainers-git-manager-mcp`
- **filesystem-manager**: `rainers-filesystem-manager-mcp`
- **database-viewer**: `rainers-database-viewer-mcp`

## 🔧 Comandos Úteis

### Iniciar Serviços

```powershell
# Desenvolvimento (backend + frontend + postgres)
docker-compose --profile dev up -d

# Produção (backend + frontend + postgres)
docker-compose --profile prod up -d

# Apenas MCPs
docker-compose --profile mcp up -d

# Tudo (dev + MCPs)
docker-compose --profile dev --profile mcp up -d
```

### Parar Serviços

```powershell
# Parar todos os serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v
```

### Reconstruir Imagens

```powershell
# Reconstruir todas as imagens
docker-compose build --no-cache

# Reconstruir um serviço específico
docker-compose build --no-cache backend
docker-compose build --no-cache frontend
```

### Ver Logs

```powershell
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Últimas 100 linhas
docker-compose logs --tail=100 backend
```

### Executar Comandos nos Containers

```powershell
# Backend
docker-compose exec backend sh

# Frontend
docker-compose exec frontend sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d rainers_mcp_hub
```

## 🧪 Testar Análise de Frontend

### Via Script

```powershell
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:2600"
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

### Via MCP (Cursor IDE)

```javascript
analyze_frontend({
  url: "http://localhost:2600",
  waitForSelector: "body",
  checkAccessibility: true,
  checkPerformance: true,
  captureScreenshot: true
})
```

## 🔍 Troubleshooting

### Serviço não inicia

```powershell
# Ver logs detalhados
docker-compose logs [nome-do-serviço]

# Verificar se há conflito de porta
netstat -ano | findstr :5000
netstat -ano | findstr :2600
netstat -ano | findstr :5432
```

### Erro de conexão com banco

```powershell
# Verificar se o PostgreSQL está rodando
docker-compose ps postgres

# Verificar logs do PostgreSQL
docker-compose logs postgres

# Testar conexão
docker-compose exec postgres pg_isready -U postgres
```

### Frontend não conecta ao backend

1. Verificar se o backend está rodando: `http://localhost:5000/api/health`
2. Verificar CORS no backend (deve permitir `http://localhost:2600`)
3. Verificar variável `NEXT_PUBLIC_API_URL` no frontend

### Playwright não funciona no Docker

O Dockerfile já está configurado para usar Chromium do sistema. Se houver problemas:

```powershell
# Verificar se o Chromium está instalado
docker-compose exec backend which chromium-browser

# Ver logs do backend
docker-compose logs backend | Select-String -Pattern "playwright|chromium"
```

### Limpar tudo e começar do zero

```powershell
# Parar e remover tudo
docker-compose down -v

# Remover imagens
docker-compose rmi -f

# Limpar sistema Docker
docker system prune -a

# Reconstruir tudo
docker-compose build --no-cache
docker-compose --profile dev --profile mcp up -d
```

## 📝 Variáveis de Ambiente

### Backend

- `DATABASE_URL`: String de conexão PostgreSQL
- `PORT`: Porta do backend (padrão: 5000)
- `JWT_SECRET`: Chave secreta para JWT
- `CORS_ORIGIN`: Origins permitidos para CORS

### Frontend

- `NEXT_PUBLIC_API_URL`: URL da API backend (padrão: http://localhost:5000/api)
- `PORT`: Porta do frontend (padrão: 2600)
- `NODE_ENV`: Ambiente (production/development)

### MCPs

- `NEXT_PUBLIC_API_URL`: URL da API backend
- `DATABASE_URL`: String de conexão PostgreSQL
- `PROJECT_ROOT`: Diretório raiz do projeto

## 🎯 Profiles Disponíveis

### dev
Serviços de desenvolvimento:
- `backend` - API NestJS
- `frontend` - Next.js
- `postgres` - PostgreSQL

### prod
Serviços de produção:
- `backend` - API NestJS (build de produção)
- `frontend` - Next.js (build de produção)
- `postgres` - PostgreSQL

### mcp
Servidores MCP:
- `code-intelligence-mcp` - Análise de código
- `git-manager-mcp` - Operações Git
- `filesystem-manager-mcp` - Operações de arquivos
- `database-viewer-mcp` - Visualização de banco

### test
Serviços para testes:
- `test-runner` - Executor de testes E2E
- `postgres` - PostgreSQL

## 📚 Próximos Passos

1. **Iniciar serviços**: Execute `.\scripts\docker-start-all.ps1`
2. **Aguardar inicialização**: Aguarde 1-2 minutos para todos os serviços iniciarem
3. **Testar backend**: Acesse `http://localhost:5000/api/health`
4. **Testar frontend**: Acesse `http://localhost:2600`
5. **Testar análise**: Execute `.\scripts\test-frontend-endpoint.ps1`
6. **Configurar MCPs**: Configure os MCPs no Cursor IDE usando os containers

## 🔗 Links Úteis

- Backend API: http://localhost:5000/api
- Frontend: http://localhost:2600
- Swagger Docs: http://localhost:5000/api/docs
- Health Check: http://localhost:5000/api/health

