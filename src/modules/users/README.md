# 👤 Módulo de Usuários

Módulo responsável pela gestão de usuários e perfis.

## Funcionalidades

- ✅ Gestão de perfis
- ✅ Informações de usuários
- ✅ Consulta de dados

## Estrutura

```
users/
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
└── users.module.ts
```

## Endpoints

### GET /api/users/profile
Obter perfil do usuário autenticado.

### GET /api/users/me
Obter informações do usuário (público).

