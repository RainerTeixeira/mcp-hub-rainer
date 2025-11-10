# 📚 Referência Rápida da API

## Base URL

```
Development: http://localhost:2500/api
Production: https://api.your-domain.com/api
```

## Autenticação

Todas as rotas protegidas requerem o header:

```
Authorization: Bearer <access_token>
```

---

## 🔐 Autenticação

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Resposta:**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": "15m",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "role": "USER"
  }
}
```

### Registro
```http
POST /auth/register
Content-Type: application/json

{
  "name": "User Name",
  "email": "user@example.com",
  "password": "password123"
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### Perfil
```http
GET /auth/profile
Authorization: Bearer <token>
```

---

## 👥 Usuários

### Listar Usuários
```http
GET /users?limit=10&offset=0&role=USER
Authorization: Bearer <token>
```

### Meus Dados
```http
GET /users/me
Authorization: Bearer <token>
```

### Perfil Completo
```http
GET /users/profile
Authorization: Bearer <token>
```

### Buscar por ID
```http
GET /users/:id
Authorization: Bearer <token>
```

### Atualizar
```http
PATCH /users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Name",
  "email": "new@email.com"
}
```

### Deletar
```http
DELETE /users/:id
Authorization: Bearer <token>
```

---

## 🔄 Workflows

### Listar
```http
GET /workflows?limit=10&offset=0&status=ACTIVE&type=PROCESS
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Workflow Name",
      "description": "Description",
      "type": "PROCESS",
      "status": "ACTIVE",
      "priority": 5,
      "steps": [...],
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0,
  "hasMore": false
}
```

### Criar
```http
POST /workflows
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Workflow Name",
  "description": "Description",
  "type": "PROCESS",
  "steps": [
    {
      "name": "Step 1",
      "type": "ACTION",
      "order": 1
    }
  ]
}
```

### Atualizar
```http
PATCH /workflows/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "COMPLETED",
  "priority": 8
}
```

### Deletar
```http
DELETE /workflows/:id
Authorization: Bearer <token>
```

---

## 🤖 IA

### Analisar Código
```http
POST /ai/analyze
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "function test() { return true; }",
  "language": "javascript"
}
```

**Resposta:**
```json
{
  "id": "uuid",
  "metrics": [
    {
      "id": "uuid",
      "name": "lines_of_code",
      "value": 1,
      "type": "count"
    }
  ],
  "suggestions": ["Consider adding error handling"],
  "createdAt": "2025-01-01T00:00:00Z"
}
```

### Métricas
```http
GET /ai/metrics
Authorization: Bearer <token>
```

### Sessões de IA

#### Listar
```http
GET /ai/sessions?limit=10&offset=0&status=ACTIVE
Authorization: Bearer <token>
```

#### Criar
```http
POST /ai/sessions
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Session Name",
  "description": "Description",
  "config": {}
}
```

#### Buscar
```http
GET /ai/sessions/:id
Authorization: Bearer <token>
```

#### Atualizar
```http
PATCH /ai/sessions/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "PAUSED"
}
```

#### Deletar
```http
DELETE /ai/sessions/:id
Authorization: Bearer <token>
```

---

## 🔍 Busca

### Buscar
```http
GET /search?q=termo&type=workflow&limit=10&offset=0
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "items": [
    {
      "id": "uuid",
      "entityType": "workflow",
      "entityId": "uuid",
      "title": "Workflow Title",
      "content": "Content...",
      "tags": ["tag1", "tag2"],
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0,
  "hasMore": false
}
```

### Indexar
```http
POST /search/index
Authorization: Bearer <token>
Content-Type: application/json

{
  "entityType": "workflow",
  "entityId": "uuid",
  "title": "Title",
  "content": "Content...",
  "tags": ["tag1", "tag2"]
}
```

---

## ❌ Códigos de Erro

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 201 | Criado |
| 400 | Dados inválidos |
| 401 | Não autenticado |
| 403 | Sem permissão |
| 404 | Não encontrado |
| 409 | Conflito (ex: email já cadastrado) |
| 429 | Rate limit excedido |
| 500 | Erro interno |

**Estrutura de Erro:**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "path": "/api/workflows"
}
```

---

## 📝 Notas

- Todos os timestamps estão em ISO 8601 (UTC)
- IDs são UUIDs (v4)
- Paginação padrão: `limit=10`, `offset=0`
- Rate limit: 100 requisições/minuto por IP

---

Para documentação completa e interativa, acesse:
**Swagger UI:** `http://localhost:2500/api/docs`

