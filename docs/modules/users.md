# Módulo: Users

## Responsabilidade
- Gerenciar dados e perfil dos usuários autenticados.

## Componentes
- Controller: rotas `/users/*`
- Service: regras de perfil e dados do usuário
- Repository: acesso ao modelo `User`

## Endpoints
- GET `/users/me`
- GET `/users/profile`
- PATCH `/users/profile`

## Fluxos
- Obter perfil, atualizar perfil, uso de guard JWT global.

## Integrações
- Swagger para documentação
- Prisma `User`, `user_preferences`, `user_sessions`