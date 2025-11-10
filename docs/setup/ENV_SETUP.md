# 🌍 Configuração de Variáveis de Ambiente

## 📋 Visão Geral

Este documento descreve todas as variáveis de ambiente utilizadas pela aplicação **Rainer's MCP Hub**.

## 🚀 Início Rápido

1. Copie o arquivo `.env.example` para `.env`:
```bash
cp .env.example .env
```

2. Edite o arquivo `.env` com seus valores:
```bash
# Edite as variáveis de ambiente conforme necessário
nano .env  # ou use seu editor preferido
```

3. Inicie a aplicação:
```bash
npm run start:dev
```

## 📝 Variáveis de Ambiente

### 🔐 Autenticação JWT

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `JWT_SECRET` | Chave secreta para assinar tokens JWT | - | ✅ |
| `JWT_EXPIRES_IN` | Tempo de expiração do access token | `24h` | ❌ |
| `JWT_REFRESH_EXPIRES_IN` | Tempo de expiração do refresh token | `7d` | ❌ |

**Exemplo:**
```env
JWT_SECRET="sua-chave-secreta-muito-segura-aqui"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"
```

### 🗄️ Banco de Dados

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `DATABASE_URL` | URL de conexão com PostgreSQL | - | ✅ |
| `POSTGRES_DB` | Nome do banco de dados | `rainers_mcp_hub` | ❌ |
| `POSTGRES_USER` | Usuário do PostgreSQL | `postgres` | ❌ |
| `POSTGRES_PASSWORD` | Senha do PostgreSQL | `postgres` | ❌ |
| `POSTGRES_PORT` | Porta do PostgreSQL | `5432` | ❌ |

**Exemplo:**
```env
DATABASE_URL="postgresql://postgres:senha@localhost:5432/rainers_mcp_hub?schema=public"
POSTGRES_DB="rainers_mcp_hub"
POSTGRES_USER="postgres"
POSTGRES_PASSWORD="postgres"
POSTGRES_PORT=5432
```

### 🌐 Servidor

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `NODE_ENV` | Ambiente de execução | `development` | ❌ |
| `PORT` | Porta do servidor HTTP | `3000` | ❌ |
| `API_PREFIX` | Prefixo da API | `api` | ❌ |
| `LOG_LEVEL` | Nível de log | `debug` | ❌ |

**Exemplo:**
```env
NODE_ENV="development"
PORT=3000
API_PREFIX="api"
LOG_LEVEL="debug"
```

### 🌍 CORS (Cross-Origin Resource Sharing)

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `CORS_ORIGIN` | Origens permitidas (use `*` para todas) | `*` | ❌ |
| `CORS_CREDENTIALS` | Permite credenciais no CORS | `true` | ❌ |

**Exemplo:**
```env
CORS_ORIGIN="*"
CORS_CREDENTIALS=true
```

### 📚 Swagger/Documentação

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `SWAGGER_TITLE` | Título da documentação Swagger | `Rainer's MCP Hub` | ❌ |
| `SWAGGER_DESCRIPTION` | Descrição da API | `API for knowledge and workflow management` | ❌ |
| `SWAGGER_VERSION` | Versão da API | `1.0` | ❌ |

**Exemplo:**
```env
SWAGGER_TITLE="Rainer's MCP Knowledge Hub"
SWAGGER_DESCRIPTION="API for knowledge and workflow management"
SWAGGER_VERSION="1.0"
```

### 📦 Metadados da Aplicação

| Variável | Descrição | Padrão | Obrigatório |
|----------|-----------|--------|-------------|
| `APP_NAME` | Nome da aplicação | `Rainer's MCP Hub` | ❌ |
| `APP_VERSION` | Versão da aplicação | `1.0.0` | ❌ |

**Exemplo:**
```env
APP_NAME="Rainer's MCP Hub"
APP_VERSION="1.0.0"
```

## 🔒 Segurança

### ⚠️ Variáveis Sensíveis

As seguintes variáveis contêm informações sensíveis e **NUNCA** devem ser versionadas:

- ✅ `JWT_SECRET`
- ✅ `DATABASE_URL`
- ✅ `POSTGRES_PASSWORD`

### 🛡️ Boas Práticas

1. **Nunca commite o arquivo `.env`**: Ele está no `.gitignore`
2. **Use `.env.example`** como template para outros desenvolvedores
3. **Gere chaves seguras**: Para JWT, use pelo menos 32 caracteres aleatórios
4. **Use senhas fortes**: Especialmente para `POSTGRES_PASSWORD` em produção
5. **Rotacione secrets**: Em produção, troque periodicamente

### 🔑 Gerando Secrets Seguros

```bash
# Gerar uma chave JWT segura (32 caracteres)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Gerar uma senha forte para PostgreSQL
openssl rand -base64 32
```

## 🐳 Docker

### Configuração com Docker Compose

O arquivo `docker-compose.yml` já está configurado para ler variáveis do `.env`:

```yaml
app:
  env_file:
    - .env  # Carrega todas as variáveis do .env
```

### Variáveis no Docker

Para configurar variáveis específicas no Docker sem modificar o `.env`:

```bash
# Criar um arquivo .env.docker diferente
docker-compose --env-file .env.docker up
```

## 🧪 Desenvolvimento

### Arquivo `.env.development`

Para desenvolvimento local, crie um arquivo `.env.development`:

```env
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub"
JWT_SECRET="dev-secret-key-change-in-production"
```

### Arquivo `.env.test`

Para testes, crie um arquivo `.env.test`:

```env
NODE_ENV=test
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub_test"
JWT_SECRET="test-secret-key"
```

## 🚢 Produção

### Configuração de Produção

Para produção, use variáveis de ambiente do sistema ou serviços de gerenciamento de secrets:

```bash
# Exemplo com Heroku
heroku config:set JWT_SECRET="sua-chave-producao"
heroku config:set DATABASE_URL="postgresql://..."

# Exemplo com Azure
az webapp config appsettings set --resource-group myResourceGroup --name myAppName --settings JWT_SECRET="..."
```

### Checklist de Produção

- [ ] Alterar `JWT_SECRET` para uma chave forte e única
- [ ] Configurar `NODE_ENV=production`
- [ ] Usar banco de dados de produção
- [ ] Configurar CORS com origens específicas
- [ ] Habilitar HTTPS
- [ ] Configurar logs apropriados
- [ ] Revisar todas as variáveis de ambiente

## 📚 Referências

- [NestJS ConfigModule](https://docs.nestjs.com/techniques/configuration)
- [dotenv](https://github.com/motdotla/dotenv)
- [Prisma Environment Variables](https://www.prisma.io/docs/guides/deployment/deploying-to-production)

---

**Última atualização**: 2025-10-26

