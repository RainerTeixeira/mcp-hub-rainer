# 🐳 Docker Documentation

This directory contains Docker-related documentation and guides.

## 📁 Files

- **DOCKER_SETUP.md** - Docker setup guide
- **GUIA_COMPLETO_DOCKER.md** - Complete Docker guide (Portuguese)
- **README_DOCKER.md** - Docker README
- **RESUMO_DOCKER_SETUP.md** - Docker setup summary (Portuguese)

## 🚀 Quick Start with Docker

```bash
# Start all services (development)
docker-compose --profile dev --profile mcp up -d

# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 📦 Available Profiles

- **dev** - Development services (backend + frontend + postgres)
- **prod** - Production services
- **mcp** - MCP servers (code-intelligence, git-manager, filesystem, database-viewer)
- **test** - Test services

## 🔗 Services

### Main Services
- **Backend**: http://localhost:5000/api
- **Frontend**: http://localhost:2600
- **Swagger**: http://localhost:5000/api/docs
- **PostgreSQL**: localhost:5432

### Monitoring Services
- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Alertmanager**: http://localhost:9093

## 📚 Related Documentation

- [Setup Guide](../setup/SETUP_GUIDE.md)
- [Quick Reference](../reference/COMANDOS_RAPIDOS.md)

