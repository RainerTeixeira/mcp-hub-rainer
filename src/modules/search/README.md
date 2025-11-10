# 🔍 Módulo de Busca

Módulo responsável pela busca e indexação de conteúdo.

## Funcionalidades

- ✅ Busca em múltiplas entidades
- ✅ Indexação de conteúdo
- ✅ Histórico de buscas
- ✅ Busca por tipo

## Estrutura

```
search/
├── application/
│   ├── dto/                    # Data Transfer Objects
│   ├── ports/                  # Interfaces/Contracts
│   └── services/               # Services de aplicação
├── domain/
│   └── entities/               # Entidades de domínio
├── infrastructure/
│   ├── controllers/            # Controladores HTTP
│   ├── repositories/           # Repositórios Prisma
│   └── services/               # Services de infraestrutura
└── search.module.ts
```

## Endpoints

### POST /api/search
Buscar no sistema.

### GET /api/search/history
Obter histórico de buscas.

### POST /api/search/index
Indexar conteúdo.

