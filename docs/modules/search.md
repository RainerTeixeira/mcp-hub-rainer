# Módulo: Search

## Responsabilidade
- Indexação e recuperação de conteúdo, histórico de buscas.

## Componentes
- Controller: rotas `/search/*`
- Service: lógica de ranking e filtros
- Repository: acesso a `SearchIndex`, `SearchHistory`

## Endpoints
- GET `/search`
- POST `/search/index`

## Fluxos
- Buscar com parâmetros (`q`, `type`, `limit`, `offset`) e registrar histórico.

## Integrações
- Swagger para documentação
- Prisma `SearchIndex`, `SearchHistory`