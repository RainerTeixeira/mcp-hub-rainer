# Arquitetura do Sistema

## Visão Geral

Plataforma modular composta por Backend NestJS (Fastify) e Frontend Next.js 14, integrada via REST sob prefixo global configurável (`API_PREFIX`, padrão `api`). Utiliza Prisma ORM com PostgreSQL, autenticação JWT (guard global), interceptores de logging e filtro global de exceções.

## Diagramas

### Arquitetura Geral

```mermaid
flowchart TB
  subgraph Client[Cliente (Next.js 14)]
    UI[UI / Páginas]
    Hooks[Hooks / TanStack Query]
    Axios[Axios + Interceptors]
  end

  subgraph API[NestJS (Fastify)]
    direction TB
    CORS[CORS]
    Pipes[ValidationPipe]
    Guard[JwtAuthGuard (global)]
    Interceptor[LoggingInterceptor]
    Filter[AllExceptionsFilter]

    subgraph Modules[Módulos]
      Auth[Auth]
      Users[Users]
      AI[AI]
      Workflows[Workflows]
      Search[Search]
      Health[Health]
    end

    Repos[Prisma Repositórios]
    Prisma[(PostgreSQL via Prisma)]
  end

  Client -->|HTTP: `/{API_PREFIX}`| API
  Modules --> Repos --> Prisma
```

## Componentes Principais

- Controladores: endpoints REST documentados via Swagger
- Serviços: regras de negócio por módulo
- Repositórios: camada de acesso Prisma
- Interceptors: `LoggingInterceptor` adiciona `x-request-id` e log estruturado
- Filtros: `AllExceptionsFilter` padroniza resposta de erros
- Guards: `JwtAuthGuard` aplicado globalmente
- Pipes: `ValidationPipe` com transformação e whitelist

## Fluxos Principais

- Autenticação:
  - `/auth/login` retorna `accessToken` e `refreshToken`
  - Guard global valida JWT em rotas protegidas
  - Frontend realiza refresh automático ao receber 401

- Busca:
  - `GET /search` com parâmetros `q`, `type`, `limit`, `offset`
  - Repositório consulta `SearchIndex` e registra `SearchHistory`

- Análise de Código (IA):
  - `POST /ai/analyze` recebe código e linguagem
  - Service persiste `CodeAnalysis` e `Metric`

- Workflows:
  - CRUD completo com `Workflow` e `WorkflowStep`
  - Execuções registradas em `workflow_executions` e `workflow_execution_steps`

## Modelos (Prisma)

Principais relações e entidades conforme `prisma/schema.prisma`:

```mermaid
erDiagram
  User ||--o{ Workflow : owns
  Workflow ||--o{ WorkflowStep : has
  CodeAnalysis ||--o{ Metric : measures
  User ||--o{ SearchHistory : records
  SearchIndex ||--o{ SearchHistory : sources
  User ||--o{ ai_sessions : starts
  User ||--o{ user_sessions : has
```

## Configuração

- Prefixo global: `API_PREFIX` (padrão `api`)
- Porta: `PORT` (padrão 2500)
- CORS: `FRONTEND_URL` permitido
- Prisma: `DATABASE_URL` em `.env`

## Escalabilidade e Performance

- Caching (a ser definido por módulo)
- Filas para tarefas pesadas (futuro)
- Preparado para extração de microserviços

## Segurança

- JWT (access + refresh), RBAC via `UserRole`
- Validação com `class-validator`
- Logs estruturados com `x-request-id`

## Monitoramento e Logging

- Swagger: `/{API_PREFIX}/docs`
- Health: `GET /{API_PREFIX}/health`, `/ready`, `/live`

## Evolução da Arquitetura

Monólito modular preparado para evolução gradual a microserviços com comunicação assíncrona.