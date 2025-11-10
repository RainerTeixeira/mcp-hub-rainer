# Módulo: Workflows

## Responsabilidade
- Gerenciar workflows, passos e execuções.

## Componentes
- Controller: rotas `/workflows/*`
- Service: regras de criação, atualização e execução
- Repository: acesso a `Workflow`, `WorkflowStep`, `workflow_executions`

## Endpoints
- GET `/workflows`
- POST `/workflows`
- GET `/workflows/:id`
- PATCH `/workflows/:id`
- DELETE `/workflows/:id`

## Fluxos
- CRUD de workflows e passos; execução registrada em entidades de execução.

## Integrações
- Swagger para documentação
- Prisma `Workflow`, `WorkflowStep`, `workflow_execution_steps`