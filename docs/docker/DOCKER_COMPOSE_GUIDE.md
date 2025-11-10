# Docker Compose - Guia de Configuração

Guia completo para usar o Docker Compose do projeto.

## 📋 Estrutura de Serviços

### 🗄️ Banco de Dados

#### `postgres`
Banco de dados único compartilhado por todos os serviços (app, MCP, testes).

- **Porta:** 5432 (configurável via `POSTGRES_PORT`)
- **Database:** `rainers_mcp_hub` (configurável via `POSTGRES_DB`)
- **Usuário:** `postgres` (configurável via `POSTGRES_USER`)
- **Volume:** `postgres_data` (persistente)
- **Uso:** Compartilhado entre aplicação principal, MCP Code Intelligence e testes

### 🚀 Aplicações

#### `app`
Aplicação NestJS principal.

- **Porta:** 4000 (configurável via `PORT`)
- **Healthcheck:** `/api/health`
- **Dependências:** `postgres-dev`

#### `test-runner`
Container para execução de testes E2E.

- **Profile:** `test`
- **Dependências:** `postgres-test`

### 🤖 Servidores MCP

#### `code-intelligence-mcp`
Servidor MCP para análise inteligente de código.

- **Dependências:** `postgres`, `app`
- **Database:** Banco compartilhado `postgres`
- **API:** Conecta-se ao serviço `app`

## 🎯 Profiles

### `dev` / `prod`
Inicia serviços de desenvolvimento/produção:
- `postgres` (banco compartilhado)
- `app`
- `code-intelligence-mcp`

### `test`
Inicia serviços de teste:
- `postgres` (banco compartilhado)
- `test-runner`

### `mcp`
Inicia apenas serviços MCP:
- `postgres` (banco compartilhado)
- `code-intelligence-mcp`

## 🚀 Comandos Úteis

### Iniciar todos os serviços
```bash
docker-compose --profile dev up -d
```

### Iniciar apenas MCP
```bash
docker-compose --profile mcp up -d
```

### Iniciar apenas aplicação (sem MCP)
```bash
docker-compose --profile dev up -d app postgres-dev
```

### Ver logs
```bash
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f app
docker-compose logs -f code-intelligence-mcp
```

### Parar serviços
```bash
docker-compose --profile dev down
```

### Reconstruir imagens
```bash
docker-compose --profile dev build --no-cache
```

### Limpar volumes (⚠️ apaga dados)
```bash
docker-compose --profile dev down -v
```

## 🔧 Variáveis de Ambiente

### Banco de Dados (Compartilhado)
```env
POSTGRES_DB=rainers_mcp_hub
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_PORT=5432
```

### Aplicação
```env
PORT=4000
API_PREFIX=api
NODE_ENV=development
```

## 🔍 Healthchecks

Todos os serviços possuem healthchecks configurados:

- **PostgreSQL:** Verifica se o banco está pronto para conexões
- **App:** Verifica se a API `/api/health` está respondendo
- **MCP:** Verifica se o processo Node.js está rodando

## 🌐 Rede

Todos os serviços estão na rede `mcp-network` (subnet: 172.28.0.0/16).

Serviços podem se comunicar usando os nomes dos containers:
- `postgres:5432`
- `app:4000`

## 📊 Volumes

### `postgres_data`
Dados persistentes do banco de dados compartilhado (usado por app, MCP e testes).

### `app_logs`
Logs da aplicação.

## 🛠️ Troubleshooting

### Container não inicia
```bash
# Ver logs
docker-compose logs [service-name]

# Verificar healthcheck
docker-compose ps
```

### Banco de dados não conecta
```bash
# Verificar se o banco está saudável
docker-compose exec postgres pg_isready -U postgres

# Verificar conexão
docker-compose exec app npm run prisma:studio
```

### Porta já em uso
Altere a porta no `.env`:
```env
PORT=4001
POSTGRES_PORT=5433
```

### Limpar tudo e recomeçar
```bash
docker-compose --profile dev down -v
docker-compose --profile dev build --no-cache
docker-compose --profile dev up -d
```

