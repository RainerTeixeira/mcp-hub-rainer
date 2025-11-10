# Referência Rápida de Variáveis de Ambiente

## 📋 Variáveis Essenciais (Obrigatórias)

### Para a Aplicação Principal
```env
JWT_SECRET=your-secret-key-here  # OBRIGATÓRIO
DATABASE_URL=postgresql://...    # OBRIGATÓRIO
```

### Para Code Intelligence MCP
```env
OPENAI_API_KEY=sk-your-key-here  # OBRIGATÓRIO
```

## 🔧 Variáveis do Serviço (App + MCPs)

### Aplicação NestJS
- `NODE_ENV` - Ambiente (development/production)
- `PORT` - Porta da API (padrão: 5000)
- `API_PREFIX` - Prefixo da API (padrão: api)
- `LOG_LEVEL` - Nível de log (debug/info/warn/error)
- `DATABASE_URL` - URL de conexão do PostgreSQL
- `JWT_SECRET` - Chave secreta JWT
- `JWT_EXPIRES_IN` - Expiração do token (padrão: 24h)
- `JWT_REFRESH_EXPIRES_IN` - Expiração do refresh token (padrão: 7d)
- `CORS_ORIGIN` - Origens permitidas (padrão: *)
- `CORS_CREDENTIALS` - Permitir credenciais (padrão: true)
- `SWAGGER_TITLE` - Título da documentação
- `SWAGGER_DESCRIPTION` - Descrição da API
- `SWAGGER_VERSION` - Versão da API

### PostgreSQL (Docker Compose)
- `POSTGRES_DB` - Nome do banco (padrão: rainers_mcp_hub)
- `POSTGRES_USER` - Usuário (padrão: postgres)
- `POSTGRES_PASSWORD` - Senha (padrão: postgres)
- `POSTGRES_PORT` - Porta (padrão: 5432)
- `POSTGRES_HOST` - Host (padrão: localhost)

### MCPs Globais
- `OPENAI_API_KEY` - Chave OpenAI (Code Intelligence)
- `PROJECT_ROOT` - Caminho do projeto (Git Manager, File System)
- `NEXT_PUBLIC_API_URL` - URL da API (Code Intelligence)

## 🚀 Setup Rápido

1. Copie `env.example` para `.env`
2. Configure apenas:
   - `JWT_SECRET` (gere uma chave segura)
   - `OPENAI_API_KEY` (obtenha em https://platform.openai.com)
   - `PROJECT_ROOT` (ajuste para seu caminho)
3. Inicie: `docker-compose --profile mcp up -d`

## 📝 Notas

- Todas as variáveis têm valores padrão no docker-compose.yml
- Os MCPs leem do `.env` automaticamente
- Variáveis são compartilhadas entre app e MCPs via Docker

