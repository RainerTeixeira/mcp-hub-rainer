# 🔄 Módulo de Workflows

Módulo responsável pela gestão de workflows de aprovação, notificação e processamento.

## Funcionalidades

- ✅ CRUD completo de workflows
- ✅ Tipos: APPROVAL, NOTIFICATION, PROCESS
- ✅ Status tracking
- ✅ Steps e notificações

## Estrutura

```
workflows/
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
└── workflows.module.ts
```

## Endpoints

### GET /api/workflows
Listar todos os workflows.

### POST /api/workflows
Criar novo workflow.

### GET /api/workflows/:id
Obter workflow por ID.

### PUT /api/workflows/:id
Atualizar workflow.

### DELETE /api/workflows/:id
Deletar workflow.

## Tipos de Workflow

- **APPROVAL**: Aprovação manual
- **NOTIFICATION**: Notificações automáticas
- **PROCESS**: Processos automatizados

## Status

- PENDING: Aguardando
- APPROVED: Aprovado
- REJECTED: Rejeitado
- COMPLETED: Concluído
- CANCELLED: Cancelado
