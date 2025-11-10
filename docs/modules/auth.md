# Módulo: Auth

## Responsabilidade
- Autenticação via JWT, emissão de `accessToken` e `refreshToken`, validação e refresh.

## Componentes
- Controller: rotas `/auth/*`
- Service: regras de login, registro e refresh
- Repository: acesso ao modelo `User`

## Endpoints
- POST `/auth/login`
- POST `/auth/register`
- POST `/auth/refresh`
- POST `/auth/logout` (se aplicável)

## Fluxos
- Login → emitir tokens → guardar no frontend → autorizar rotas protegidas
- Refresh automático no frontend via interceptor quando 401

## Integrações
- Swagger para documentação
- Prisma `User`, `auth_tokens`, `RefreshToken`