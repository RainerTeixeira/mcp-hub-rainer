# 🚀 Comandos Rápidos - Docker

## Iniciar Tudo

```powershell
# Script automatizado (recomendado)
.\scripts\docker-start-all.ps1

# Ou manualmente
docker-compose --profile dev --profile mcp up -d --build
```

## Ver Status

```powershell
# Status dos containers
docker-compose ps

# Logs em tempo real
docker-compose logs -f

# Logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
```

## Parar Tudo

```powershell
# Parar serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v
```

## Testar

```powershell
# Backend
curl http://localhost:5000/api/health

# Frontend
curl http://localhost:2600

# Análise de frontend
.\scripts\test-frontend-endpoint.ps1
```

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

