# Referência Completa de Variáveis de Ambiente

Este documento lista TODAS as variáveis de ambiente usadas no projeto, organizadas por categoria.

## 📋 Índice

- [Configuração do Ambiente](#configuração-do-ambiente)
- [API](#api)
- [Database](#database)
- [Autenticação](#autenticação)
- [CORS](#cors)
- [Swagger](#swagger)
- [OpenAI](#openai)
- [MCPs](#mcps)
- [Throttle/Rate Limiting](#throttlerate-limiting)
- [Performance](#performance)
- [Command Execution](#command-execution)
- [AI Metrics](#ai-metrics)
- [Testes](#testes)

---

## 🔧 Configuração do Ambiente

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `NODE_ENV` | string | `development` | Ambiente da aplicação (development/production) |
| `PORT` | number | `5000` | Porta onde a aplicação será executada |
| `PORT_DEFAULT` | number | `5000` | Porta padrão (fallback se PORT não configurado) |
| `HOST` | string | `0.0.0.0` | Host onde a aplicação será executada |
| `LOG_LEVEL` | string | `debug` | Nível de log (error/warn/info/debug) |

**Uso no código:**
- `src/main.ts` - Porta e host da aplicação
- `src/common/middlewares/security.middleware.ts` - NODE_ENV para headers
- `src/common/interceptors/performance.interceptor.ts` - NODE_ENV para logs

---

## 🌐 API

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `API_PREFIX` | string | `api` | Prefixo da API (ex: `/api/v1`) |

**Uso no código:**
- `src/main.ts` - Prefixo global da API
- `src/modules/ai/infrastructure/controllers/ai.controller.ts` - Endpoints

---

## 🗄️ Database

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `DATABASE_URL` | string | - | URL completa de conexão do PostgreSQL |
| `POSTGRES_DB` | string | `rainers_mcp_hub` | Nome do banco de dados |
| `POSTGRES_USER` | string | `postgres` | Usuário do banco |
| `POSTGRES_PASSWORD` | string | `postgres` | Senha do banco |
| `POSTGRES_PORT` | number | `5432` | Porta do banco |
| `POSTGRES_HOST` | string | `localhost` | Host do banco (acesso externo) |
| `POSTGRES_DOCKER_HOST` | string | `postgres` | Host do banco no Docker (comunicação entre containers) |

**Uso no código:**
- `src/common/prisma/prisma.service.ts` - Conexão com banco
- `docker-compose.yml` - Configuração do serviço PostgreSQL

---

## 🔐 Autenticação

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `JWT_SECRET` | string | - | Chave secreta para assinar tokens JWT (OBRIGATÓRIO) |
| `JWT_EXPIRES_IN` | string | `24h` | Tempo de expiração do token de acesso |
| `JWT_REFRESH_EXPIRES_IN` | string | `7d` | Tempo de expiração do refresh token |
| `JWT_REFRESH_SECRET` | string | - | Chave secreta para refresh tokens (opcional) |

**Uso no código:**
- `src/modules/auth/auth.module.ts` - Configuração JWT
- `src/modules/auth/infrastructure/services/jwt.service.ts` - Geração de tokens

---

## 🌍 CORS

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `CORS_ORIGIN` | string | `*` | Origens permitidas (use `*` para todas) |
| `CORS_CREDENTIALS` | boolean | `true` | Permitir credenciais nas requisições |

**Uso no código:**
- `src/main.ts` - Configuração CORS

---

## 📚 Swagger

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `SWAGGER_TITLE` | string | `"Rainer's MCP Knowledge Hub"` | Título da documentação |
| `SWAGGER_DESCRIPTION` | string | `"API for knowledge and workflow management"` | Descrição da API |
| `SWAGGER_VERSION` | string | `1.0` | Versão da API |

**Uso no código:**
- `src/main.ts` - Configuração Swagger

---

## 🤖 OpenAI

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `OPENAI_API_KEY` | string | - | Chave da API OpenAI (OPCIONAL) |
| `OPENAI_API_URL` | string | `https://api.openai.com/v1/chat/completions` | URL da API OpenAI |
| `OPENAI_MODEL` | string | `gpt-4o-mini` | Modelo OpenAI a ser usado |
| `OPENAI_TEMPERATURE` | number | `0.3` | Temperatura do modelo (0.0-2.0) |
| `OPENAI_MAX_TOKENS` | number | `2000` | Número máximo de tokens na resposta |
| `OPENAI_TIMEOUT` | number | `30000` | Timeout para requisições em ms (30s) |

**Uso no código:**
- `src/modules/ai/application/services/ai-analysis.service.ts` - Chamadas OpenAI

**Nota:** Se `OPENAI_API_KEY` não estiver configurado, o sistema usa a IA integrada do Cursor IDE.

---

## 🚀 MCPs

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `PROJECT_ROOT` | string | - | Diretório raiz do projeto (usado pelos MCPs) |
| `NEXT_PUBLIC_API_URL` | string | `http://localhost:5000` | URL da API para Code Intelligence MCP |
| `MCP_NODE_ENV` | string | `production` | Ambiente dos MCPs |
| `MCP_LOG_LEVEL` | string | `info` | Nível de log dos MCPs |

**Uso no código:**
- `mcp/code-intelligence/server.js` - Code Intelligence MCP
- `mcp/git-manager/server.js` - Git Manager MCP
- `mcp/filesystem-manager/server.js` - File System Manager MCP

---

## ⚡ Throttle/Rate Limiting

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `THROTTLE_TTL` | number | `60000` | Tempo da janela de throttle em ms (1 minuto) |
| `THROTTLE_LIMIT` | number | `100` | Número máximo de requisições por janela |

**Uso no código:**
- `src/app.module.ts` - Configuração do ThrottlerModule

---

## 📊 Performance

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `PERFORMANCE_SLOW_THRESHOLD` | number | `1000` | Threshold em ms para considerar requisição lenta (1 segundo) |

**Uso no código:**
- `src/common/interceptors/performance.interceptor.ts` - Monitoramento de performance

---

## 🖥️ Command Execution

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `COMMAND_TIMEOUT` | number | `60000` | Timeout padrão para execução de comandos em ms (60s) |

**Uso no código:**
- `src/modules/ai/application/services/ai-analysis.service.ts` - Execução de comandos

---

## 📈 AI Metrics

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `AI_METRICS_DEFAULT_LIMIT` | number | `10` | Limite padrão de métricas retornadas |

**Uso no código:**
- `src/modules/ai/application/services/ai-analysis.service.ts` - Métricas de IA

---

## 🧪 Testes

| Variável | Tipo | Padrão | Descrição |
|----------|------|--------|-----------|
| `TEST_PORT` | number | `2501` | Porta para testes |
| `TEST_JWT_SECRET` | string | `test-secret` | Secret JWT para testes |

**Uso no código:**
- `docker-compose.yml` - Serviço test-runner

---

## 📝 Variáveis do Docker Compose

Estas variáveis são usadas apenas no `docker-compose.yml`:

| Variável | Descrição |
|----------|-----------|
| `POSTGRES_DB` | Nome do banco |
| `POSTGRES_USER` | Usuário do banco |
| `POSTGRES_PASSWORD` | Senha do banco |
| `POSTGRES_PORT` | Porta do banco |
| `POSTGRES_DOCKER_HOST` | Host do banco no Docker |

---

## ✅ Checklist de Configuração

### Obrigatórias
- [ ] `JWT_SECRET` - Gere uma chave segura
- [ ] `DATABASE_URL` - Configure a conexão do banco
- [ ] `POSTGRES_PASSWORD` - Use uma senha forte

### Opcionais (mas recomendadas)
- [ ] `OPENAI_API_KEY` - Se quiser usar OpenAI (ou deixe sem configurar para usar Cursor)
- [ ] `PROJECT_ROOT` - Caminho absoluto do projeto
- [ ] `NEXT_PUBLIC_API_URL` - URL da API

### Opcionais (têm valores padrão)
- `PORT` - Padrão: 5000
- `API_PREFIX` - Padrão: api
- `NODE_ENV` - Padrão: development
- `LOG_LEVEL` - Padrão: debug
- `THROTTLE_TTL` - Padrão: 60000
- `THROTTLE_LIMIT` - Padrão: 100
- `COMMAND_TIMEOUT` - Padrão: 60000
- `PERFORMANCE_SLOW_THRESHOLD` - Padrão: 1000
- `AI_METRICS_DEFAULT_LIMIT` - Padrão: 10

---

## 🔍 Verificação

Para verificar se todas as variáveis estão configuradas:

```bash
# Verificar quais variáveis estão faltando
docker-compose config 2>&1 | grep -i "variable is not set"
```

---

## 📚 Referências

- [env.example](../env.example) - Template completo
- [Guia de Uso de ENV](./ENV_USAGE_GUIDE.md) - Como usar no código
- [Docker Compose Guide](./DOCKER_COMPOSE_GUIDE.md) - Configuração Docker

