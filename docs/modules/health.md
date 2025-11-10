# Módulo: Health

## Responsabilidade
- Expor endpoints de saúde e prontidão do sistema.

## Componentes
- Controller: rotas `/health/*`
- Service: status de dependências

## Endpoints
- GET `/health`
- GET `/health/ready`
- GET `/health/live`

## Integrações
- Usado por monitoramento e liveness/readiness em orquestradores