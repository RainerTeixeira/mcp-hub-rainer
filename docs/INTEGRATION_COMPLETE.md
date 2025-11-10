# 🔗 Documentação de Integração Completa - Frontend & Backend

**Versão**: 2.0  
**Data**: 2025  
**Status**: ✅ Completo

---

## 📑 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura da Integração](#arquitetura-da-integração)
3. [Fluxos de Comunicação](#fluxos-de-comunicação)
4. [Endpoints e Serviços](#endpoints-e-serviços)
5. [Autenticação e Segurança](#autenticação-e-segurança)
6. [Tratamento de Erros](#tratamento-de-erros)
7. [Validação de Dados](#validação-de-dados)
8. [Performance e Monitoramento](#performance-e-monitoramento)
9. [Guia de Instalação](#guia-de-instalação)
10. [Guia de Deploy](#guia-de-deploy)
11. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

A integração entre o frontend (Next.js) e o backend (NestJS) foi implementada seguindo os princípios de arquitetura limpa, segurança e escalabilidade.

### Stack Tecnológica

**Backend:**
- NestJS 10.3+
- Fastify (HTTP Server)
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Swagger/OpenAPI

**Frontend:**
- Next.js 14.2+
- React 18.3+
- TypeScript
- Axios
- React Query (@tanstack/react-query)
- Zod (Validação)
- TailwindCSS

---

## 🏗️ Arquitetura da Integração

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                      │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Pages/    │  │  Components  │  │   Hooks/     │     │
│  │   Routes    │──┤   (UI)       │──┤   Business   │     │
│  └─────────────┘  └──────────────┘  └──────────────┘     │
│         │                │                    │           │
│         └────────────────┼────────────────────┘           │
│                          │                                 │
│                  ┌───────▼────────┐                        │
│                  │  API Services  │                        │
│                  │  (lib/api/*)   │                        │
│                  └───────┬────────┘                        │
│                          │                                 │
│                  ┌───────▼────────┐                        │
│                  │  Axios Client │                        │
│                  │ (Interceptors) │                        │
│                  └───────┬────────┘                        │
└──────────────────────────┼─────────────────────────────────┘
                           │
                      HTTP/REST
                           │
┌──────────────────────────▼─────────────────────────────────┐
│                  BACKEND (NestJS)                         │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Controllers │──┤   Services   │──┤ Repositories  │     │
│  └─────────────┘  └──────────────┘  └──────────────┘     │
│         │                │                    │           │
│         └────────────────┼────────────────────┘           │
│                          │                                 │
│                  ┌───────▼────────┐                        │
│                  │  Middlewares    │                        │
│                  │   Guards        │                        │
│                  └───────┬────────┘                        │
│                          │                                 │
│                  ┌───────▼────────┐                        │
│                  │   Prisma ORM    │                        │
│                  └───────┬────────┘                        │
└──────────────────────────┼─────────────────────────────────┘
                           │
                    PostgreSQL
```

---

## 🔄 Fluxos de Comunicação

### 1. Fluxo de Autenticação

```
┌─────────┐                    ┌─────────┐
│ Browser │                    │ Backend │
└────┬────┘                    └────┬────┘
     │                              │
     │ POST /api/auth/login         │
     ├─────────────────────────────>│
     │ { email, password }          │
     │                              │
     │                              │ Valida credenciais
     │                              │ Gera JWT tokens
     │                              │
     │ { accessToken, refreshToken,  │
     │  user }                      │
     │<─────────────────────────────┤
     │                              │
     │ Armazena tokens no localStorage │
     │                              │
     │ GET /api/auth/profile        │
     │ Authorization: Bearer <token>│
     ├─────────────────────────────>│
     │                              │ Valida JWT
     │                              │
     │ { user }                     │
     │<─────────────────────────────┤
```

### 2. Fluxo de Refresh Token

```
┌─────────┐                    ┌─────────┐
│ Browser │                    │ Backend │
└────┬────┘                    └────┬────┘
     │                              │
     │ Requisição autenticada       │
     │ Authorization: Bearer <token> │
     ├─────────────────────────────>│
     │                              │
     │ 401 Unauthorized             │
     │<─────────────────────────────┤
     │                              │
     │ POST /api/auth/refresh       │
     │ { refreshToken }             │
     ├─────────────────────────────>│
     │                              │
     │ { accessToken, refreshToken }│
     │<─────────────────────────────┤
     │                              │
     │ Atualiza tokens              │
     │ Retry da requisição original │
     ├─────────────────────────────>│
     │                              │
     │ 200 OK                       │
     │<─────────────────────────────┤
```

---

## 🌐 Endpoints e Serviços

### Autenticação (`/api/auth`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/auth/login` | Login de usuário | Pública |
| POST | `/auth/register` | Registro de usuário | Pública |
| POST | `/auth/refresh` | Renovar token | Pública |
| GET | `/auth/profile` | Perfil do usuário | ✅ Requerida |

**Frontend Service:** `lib/api/auth.ts`

```typescript
import { authService } from '@/lib/api';

// Login
const response = await authService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Refresh token
const newTokens = await authService.refreshToken(refreshToken);
```

### Usuários (`/api/users`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/users` | Lista usuários | ✅ Requerida |
| GET | `/users/me` | Dados do usuário atual | ✅ Requerida |
| GET | `/users/profile` | Perfil completo | ✅ Requerida |
| GET | `/users/:id` | Buscar por ID | ✅ Requerida |
| PATCH | `/users/:id` | Atualizar usuário | ✅ Requerida |
| DELETE | `/users/:id` | Remover usuário | ✅ Requerida |

**Frontend Service:** `lib/api/users.ts`

### Workflows (`/api/workflows`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/workflows` | Lista workflows | ✅ Requerida |
| GET | `/workflows/:id` | Buscar workflow | ✅ Requerida |
| POST | `/workflows` | Criar workflow | ✅ Requerida |
| PATCH | `/workflows/:id` | Atualizar workflow | ✅ Requerida |
| DELETE | `/workflows/:id` | Deletar workflow | ✅ Requerida |

**Frontend Service:** `lib/api/workflows.ts`

### IA (`/api/ai`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/ai/analyze` | Analisar código | ✅ Requerida |
| GET | `/ai/metrics` | Métricas de IA | ✅ Requerida |
| GET | `/ai/sessions` | Lista sessões | ✅ Requerida |
| GET | `/ai/sessions/:id` | Buscar sessão | ✅ Requerida |
| POST | `/ai/sessions` | Criar sessão | ✅ Requerida |
| PATCH | `/ai/sessions/:id` | Atualizar sessão | ✅ Requerida |
| DELETE | `/ai/sessions/:id` | Deletar sessão | ✅ Requerida |

**Frontend Service:** `lib/api/ai.ts`

### Busca (`/api/search`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/search` | Buscar conteúdo | ✅ Requerida |
| POST | `/search/index` | Indexar conteúdo | ✅ Requerida |

**Frontend Service:** `lib/api/search.ts`

---

## 🔐 Autenticação e Segurança

### JWT Authentication

O sistema utiliza JWT (JSON Web Tokens) para autenticação:

- **Access Token**: Válido por 15 minutos (padrão)
- **Refresh Token**: Válido por 7 dias (padrão)

### Segurança Implementada

✅ **Headers de Segurança** (Security Middleware):
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`
- `Strict-Transport-Security` (HTTPS em produção)

✅ **Rate Limiting**:
- 100 requisições por minuto por IP (configurável)
- Implementado com `@fastify/rate-limit`

✅ **CORS**:
- Configurável via variáveis de ambiente
- Suporte a múltiplas origens

✅ **Validação de Input**:
- Backend: `class-validator` + ValidationPipe
- Frontend: Zod schemas

---

## ⚠️ Tratamento de Erros

### Backend

Todos os erros são capturados pelo `AllExceptionsFilter`:

```typescript
// Estrutura padrão de erro
{
  statusCode: number,
  message: string | string[],
  error: string,
  timestamp: string,
  path: string
}
```

### Frontend

O Axios possui interceptors para tratamento automático:

```typescript
// Interceptor de resposta
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Refresh token automático em 401
    // Redirecionamento para login se necessário
    // Logging de erros
  }
);

// Helper para extrair mensagens de erro
import { handleApiError } from '@/lib/axios';
const errorMessage = handleApiError(error);
```

**Códigos HTTP mais comuns:**
- `200` - Sucesso
- `201` - Criado
- `400` - Dados inválidos
- `401` - Não autenticado
- `403` - Sem permissão
- `404` - Não encontrado
- `429` - Rate limit excedido
- `500` - Erro interno do servidor

---

## ✅ Validação de Dados

### Backend (class-validator)

```typescript
// DTOs com decorators de validação
export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
```

### Frontend (Zod)

```typescript
// Schemas de validação
import { loginSchema } from '@/lib/validations';

// Uso com react-hook-form
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(loginSchema)
});
```

**Schemas disponíveis:**
- `loginSchema` - Validação de login
- `registerSchema` - Validação de registro
- `createWorkflowSchema` - Validação de workflow
- `updateWorkflowSchema` - Atualização de workflow
- `analyzeCodeSchema` - Validação de análise de código
- `createAiSessionSchema` - Validação de sessão de IA

---

## 📊 Performance e Monitoramento

### Interceptor de Performance

O backend adiciona headers de métricas:
- `X-Request-Start-Time`: Timestamp de início
- `X-Response-Time`: Duração da requisição

### Logging Estruturado

Todas as requisições são logadas com:
- Request ID único
- Método HTTP
- URL
- Status code
- Tempo de resposta
- User ID (se autenticado)

### Otimizações

✅ **Compressão**: Gzip/Deflate habilitado  
✅ **Cache**: React Query com staleTime configurado  
✅ **Paginação**: Todos os endpoints de lista suportam paginação  
✅ **Índices de BD**: Prisma gera índices otimizados

---

## 🚀 Guia de Instalação

### Pré-requisitos

- Node.js 18+ ou 20+
- PostgreSQL 15+
- npm ou yarn
- Git

### 1. Clone o Repositório

```bash
git clone <repository-url>
cd mcp-hub-rainer
```

### 2. Backend Setup

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas configurações

# Configurar banco de dados
docker-compose up -d postgres-dev

# Executar migrações
npx prisma generate
npx prisma migrate dev

# Iniciar servidor de desenvolvimento
npm run start:dev
```

O backend estará disponível em: `http://localhost:2500`

**Swagger/API Docs:** `http://localhost:2500/api/docs`

### 3. Frontend Setup

```bash
cd knowledge-management-frontend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas configurações

# Iniciar servidor de desenvolvimento
npm run dev
```

O frontend estará disponível em: `http://localhost:2600`

### 4. Verificar Integração

1. Acesse `http://localhost:2600`
2. Faça login ou registro
3. Navegue pelas funcionalidades
4. Verifique no Network tab do DevTools se as requisições estão sendo feitas corretamente

---

## 🌍 Guia de Deploy

### Variáveis de Ambiente (Produção)

**Backend (.env):**
```env
NODE_ENV=production
PORT=2500
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=<strong-secret-min-32-chars>
JWT_REFRESH_SECRET=<strong-secret-min-32-chars>
CORS_ORIGIN=https://your-frontend-domain.com
RATE_LIMIT_MAX=200
```

**Frontend (.env.production):**
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api
```

### Build

**Backend:**
```bash
npm run build
npm run start:prod
```

**Frontend:**
```bash
npm run build
npm start
```

### Docker (Recomendado)

```bash
# Build
docker-compose -f docker-compose.prod.yml build

# Start
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🔧 Troubleshooting

### Erro: "Cannot connect to API"

**Possíveis causas:**
1. Backend não está rodando
2. URL da API incorreta no frontend
3. CORS não configurado corretamente

**Solução:**
- Verifique se o backend está rodando na porta 2500
- Confirme `NEXT_PUBLIC_API_URL` no frontend
- Verifique `CORS_ORIGIN` no backend

### Erro: "401 Unauthorized"

**Possíveis causas:**
1. Token expirado
2. Token inválido
3. Refresh token falhou

**Solução:**
- O sistema deve tentar refresh automaticamente
- Se persistir, faça logout e login novamente
- Verifique JWT_SECRET no backend

### Erro: "429 Too Many Requests"

**Causa:** Rate limit excedido

**Solução:**
- Aguarde 1 minuto
- Aumente `RATE_LIMIT_MAX` no backend (se apropriado)

### Problemas de CORS

**Sintomas:** Requisições bloqueadas no browser

**Solução:**
```env
# Backend .env
CORS_ORIGIN=http://localhost:2600,http://localhost:3000
CORS_CREDENTIALS=true
```

---

## 📚 Referências

- [Swagger API Docs](http://localhost:2500/api/docs) - Documentação interativa da API
- [NestJS Docs](https://docs.nestjs.com/) - Documentação oficial do NestJS
- [Next.js Docs](https://nextjs.org/docs) - Documentação oficial do Next.js
- [React Query Docs](https://tanstack.com/query/latest) - Documentação do React Query
- [Zod Docs](https://zod.dev/) - Documentação do Zod

---

## 📝 Changelog

### v2.0 (2025)
- ✅ Integração completa frontend-backend
- ✅ Validação com Zod no frontend
- ✅ Tratamento robusto de erros
- ✅ Middlewares de segurança
- ✅ Monitoramento de performance
- ✅ Documentação completa

### v1.0 (2025)
- ✅ Estrutura inicial
- ✅ Autenticação JWT
- ✅ CRUD básico

---

**Desenvolvido com ❤️ por Rainer**

