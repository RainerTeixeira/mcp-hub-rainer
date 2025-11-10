# API Endpoints Documentation

Prefixo global: `/{API_PREFIX}` (padrão `api`). Exemplos assumem `API_PREFIX=api`.

## Autenticação

Base: `/api/auth`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/login` | Autentica um usuário |
| POST | `/register` | Registra um novo usuário |
| POST | `/refresh` | Atualiza o token de acesso |
| POST | `/logout` | Invalida sessão ou tokens (se aplicável) |

### Exemplo — Login (curl)
```bash
curl -X POST http://localhost:2500/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```

Resposta
```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>",
  "user": {
    "id": "uuid",
    "name": "string",
    "email": "user@example.com",
    "role": "USER"
  }
}
```

## Usuários

Base: `/api/users`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/me` | Retorna o usuário atual |
| GET | `/profile` | Retorna o perfil do usuário |
| PATCH | `/profile` | Atualiza o perfil do usuário |

Headers obrigatórios: `Authorization: Bearer <accessToken>`

### Exemplo — Perfil
```bash
curl http://localhost:2500/api/users/profile \
  -H "Authorization: Bearer <accessToken>"
```

## IA e Análise

Base: `/api/ai`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/analyze` | Analisa código com IA |
| GET | `/metrics` | Obtém métricas de análise |

### Exemplo — Analyze
```bash
curl -X POST http://localhost:2500/api/ai/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"code":"console.log(123)","language":"javascript"}'
```

Resposta
```json
{
  "id": "uuid",
  "metrics": [
    { "id": "uuid", "name": "cyclomatic_complexity", "value": 3, "type": "number" }
  ],
  "suggestions": ["Use const instead of var"],
  "createdAt": "2025-01-01T12:00:00.000Z"
}
```

## Workflows

Base: `/api/workflows`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Lista workflows |
| POST | `/` | Cria um novo workflow |
| GET | `/:id` | Obtém um workflow específico |
| PATCH | `/:id` | Atualiza um workflow |
| DELETE | `/:id` | Remove um workflow |

### Exemplo — Create Workflow
```bash
curl -X POST http://localhost:2500/api/workflows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{
    "name":"Onboarding",
    "description":"Processo de onboarding",
    "type":"PROCESS",
    "config":{},
    "steps":[{"name":"Criar usuário","type":"CREATE_USER","order":1,"config":{}}]
  }'
```

## Busca

Base: `/api/search`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Realiza uma busca |
| POST | `/index` | Indexa conteúdo para busca |

### Parâmetros
- `q`: termo de busca (obrigatório)
- `type`: tipo de conteúdo (opcional)
- `limit`: padrão 10, máximo 100
- `offset`: padrão 0

### Exemplo — Busca
```bash
curl "http://localhost:2500/api/search?q=workflow&type=doc&limit=5"
```

## Health Check

Base: `/api/health`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Verifica o status da aplicação |
| GET | `/ready` | Verifica se a aplicação está pronta |
| GET | `/live` | Verifica se a aplicação está viva |

## Segurança

Headers:
- `Authorization`: Bearer token
- `Content-Type`: application/json

CORS:
- Origem: `FRONTEND_URL` (ex.: `http://localhost:3000`)
- Métodos: GET, POST, PUT, PATCH, DELETE
- Headers: Content-Type, Authorization

## Paginação

Parâmetros:
- `limit`: padrão 10, máximo 100
- `offset`: padrão 0

Resposta:
```json
{ "items": [], "total": 0, "limit": 10, "offset": 0, "hasMore": false }
```

## Tratamento de Erros

Formato de erro (padronizado pelo `AllExceptionsFilter`):
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized",
  "timestamp": "2025-01-01T12:00:00.000Z",
  "path": "/api/users/me"
}
```

Comuns: 400, 401, 403, 404, 422, 429, 500

## Rate Limiting

- Política: até 100 RPM por IP (se habilitado)
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`