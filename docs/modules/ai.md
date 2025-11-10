# Módulo: AI (Code Analysis)

## Responsabilidade
- Analisar código, gerar métricas e sugestões.

## Componentes
- Controller: rotas `/ai/*`
- Service: análise e persistência
- Repository: acesso a `CodeAnalysis` e `Metric`

## Endpoints
- POST `/ai/analyze`
- GET `/ai/metrics`

## Fluxos
- Receber código → analisar → persistir métricas → retornar sugestões.

## Integrações
- Swagger para documentação
- Prisma `CodeAnalysis`, `Metric`