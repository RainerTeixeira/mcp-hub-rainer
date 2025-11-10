# 🏥 Módulo de Health Checks

Módulo responsável pelo monitoramento de saúde da aplicação.

## Funcionalidades

- ✅ Health check da aplicação
- ✅ Status do banco de dados
- ✅ Verificação de conectividade

## Estrutura

```
health/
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
└── health.module.ts
```

## Endpoints

### GET /api/health
Verifica o status da aplicação e banco de dados.

**Resposta:**
```json
{
  "status": "up",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected"
}
```

## Testes

```bash
npm run test src/modules/health
```

