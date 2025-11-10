# 🐳 Guia Completo - Docker Setup para Produção Local

## 📋 Visão Geral do Ecossistema

Este projeto é um ecossistema completo composto por:

1. **Backend API** (NestJS) - Porta 5000
2. **Frontend** (Next.js) - Porta 2600
3. **PostgreSQL** - Porta 5432
4. **MCPs** - Servidores Model Context Protocol

Todos os serviços rodam no Docker e se comunicam através de uma rede Docker isolada.

## 🚀 Início Rápido

### Passo 1: Preparar Ambiente

```powershell
# 1. Verificar Docker
docker --version
docker-compose --version

# 2. Criar arquivo .env (se não existir)
Copy-Item env.example .env

# 3. Editar .env e configurar variáveis necessárias
# Especialmente: DATABASE_URL, JWT_SECRET, CORS_ORIGIN
```

### Passo 2: Iniciar Todos os Serviços

```powershell
# Opção A: Usando script automatizado (Recomendado)
.\scripts\docker-start-all.ps1

# Opção B: Manualmente
docker-compose --profile dev --profile mcp up -d --build
```

### Passo 3: Aguardar Inicialização

Aguarde 1-2 minutos para todos os serviços iniciarem. Você pode acompanhar os logs:

```powershell
docker-compose logs -f
```

### Passo 4: Verificar Status

```powershell
# Ver status de todos os serviços
docker-compose ps

# Testar backend
curl http://localhost:5000/api/health

# Testar frontend
curl http://localhost:2600
```

## 📊 Estrutura dos Serviços

### Backend (NestJS)
- **Container**: `rainers-mcp-hub-backend`
- **Porta Externa**: `5000`
- **URL**: `http://localhost:5000`
- **URL Interna (Docker)**: `http://backend:5000`
- **Health Check**: `http://localhost:5000/api/health`
- **Swagger**: `http://localhost:5000/api/docs`

### Frontend (Next.js)
- **Container**: `rainers-mcp-hub-frontend`
- **Porta Externa**: `2600`
- **URL**: `http://localhost:2600`
- **URL Interna (Docker)**: `http://frontend:2600`
- **API Backend**: Configurado via `NEXT_PUBLIC_API_URL`

### PostgreSQL
- **Container**: `rainers-mcp-hub-postgres`
- **Porta Externa**: `5432`
- **Host Interno (Docker)**: `postgres`
- **Database**: `rainers_mcp_hub`
- **User**: `postgres`
- **Password**: Configurado no `.env`

### MCPs (Model Context Protocol)
- **code-intelligence-mcp**: Análise de código e frontend
- **git-manager-mcp**: Operações Git
- **filesystem-manager-mcp**: Operações de arquivos
- **database-viewer-mcp**: Visualização de banco de dados

## 🔧 Configuração de Comunicação

### Backend → Frontend
- Backend expõe API na porta 5000
- Frontend faz requisições para `http://localhost:5000/api` (do browser)
- CORS configurado para permitir `http://localhost:2600`

### Frontend → Backend
- Frontend usa `NEXT_PUBLIC_API_URL` para requisições do browser
- No Docker: `http://localhost:5000/api` (acessível do browser)
- SSR pode usar `http://backend:5000/api` (comunicação interna)

### MCPs → Backend
- MCPs usam `http://backend:5000` para comunicação interna
- Configurado via `NEXT_PUBLIC_API_URL` no docker-compose

## 🧪 Testar Análise de Frontend

### Via Script (Recomendado)

```powershell
.\scripts\test-frontend-endpoint.ps1
```

### Via API REST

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

## 📝 Comandos Úteis

### Gerenciar Serviços

```powershell
# Iniciar serviços
docker-compose --profile dev --profile mcp up -d

# Parar serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Reiniciar um serviço específico
docker-compose restart backend
docker-compose restart frontend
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

### Reconstruir Imagens

```powershell
# Reconstruir tudo
docker-compose build --no-cache

# Reconstruir serviço específico
docker-compose build --no-cache backend
docker-compose build --no-cache frontend
```

### Executar Comandos nos Containers

```powershell
# Backend
docker-compose exec backend sh
docker-compose exec backend npm run prisma:migrate
docker-compose exec backend npm run prisma:generate

# Frontend
docker-compose exec frontend sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d rainers_mcp_hub
```

## 🔍 Troubleshooting

### Problema: Serviço não inicia

**Solução**:
```powershell
# Ver logs detalhados
docker-compose logs [nome-do-serviço]

# Verificar se há conflito de porta
netstat -ano | findstr :5000
netstat -ano | findstr :2600
netstat -ano | findstr :5432
```

### Problema: Frontend não conecta ao backend

**Solução**:
1. Verificar se o backend está rodando: `http://localhost:5000/api/health`
2. Verificar CORS no backend (deve incluir `http://localhost:2600`)
3. Verificar variável `NEXT_PUBLIC_API_URL` no frontend
4. Verificar logs: `docker-compose logs frontend`

### Problema: Playwright não funciona no Docker

**Solução**:
O Dockerfile já está configurado para usar Chromium do sistema. Se houver problemas:

```powershell
# Verificar se o Chromium está instalado
docker-compose exec backend which chromium-browser

# Ver logs do backend
docker-compose logs backend | Select-String -Pattern "playwright|chromium"
```

### Problema: Banco de dados não conecta

**Solução**:
```powershell
# Verificar se o PostgreSQL está rodando
docker-compose ps postgres

# Verificar logs
docker-compose logs postgres

# Testar conexão
docker-compose exec postgres pg_isready -U postgres

# Verificar variável DATABASE_URL
docker-compose exec backend env | Select-String DATABASE_URL
```

## 🎯 Profiles Disponíveis

### dev
Inicia serviços de desenvolvimento:
- `backend` - API NestJS (hot-reload)
- `frontend` - Next.js
- `postgres` - PostgreSQL

### prod
Inicia serviços de produção:
- `backend` - API NestJS (build otimizado)
- `frontend` - Next.js (build otimizado)
- `postgres` - PostgreSQL

### mcp
Inicia servidores MCP:
- `code-intelligence-mcp`
- `git-manager-mcp`
- `filesystem-manager-mcp`
- `database-viewer-mcp`

### test
Inicia serviços para testes:
- `test-runner` - Executor de testes E2E
- `postgres` - PostgreSQL

## 📚 Próximos Passos

1. ✅ **Iniciar serviços**: Execute `.\scripts\docker-start-all.ps1`
2. ✅ **Aguardar inicialização**: Aguarde 1-2 minutos
3. ✅ **Testar backend**: Acesse `http://localhost:5000/api/health`
4. ✅ **Testar frontend**: Acesse `http://localhost:2600`
5. ✅ **Testar análise**: Execute `.\scripts\test-frontend-endpoint.ps1`
6. ✅ **Configurar MCPs**: Configure os MCPs no Cursor IDE

## 🔗 URLs do Ecossistema

- **Backend API**: http://localhost:5000/api
- **Frontend**: http://localhost:2600
- **Swagger Docs**: http://localhost:5000/api/docs
- **Health Check**: http://localhost:5000/api/health
- **PostgreSQL**: localhost:5432

## 📖 Documentação Adicional

- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Detalhes técnicos do Docker
- [TESTE_ENDPOINT_FRONTEND.md](./TESTE_ENDPOINT_FRONTEND.md) - Guia de testes
- [RESUMO_CONFIGURACAO_FRONTEND.md](./RESUMO_CONFIGURACAO_FRONTEND.md) - Configuração do frontend

