# 🔐 Módulo de Autenticação

Módulo responsável pela autenticação e autorização de usuários no sistema.

## Funcionalidades

- ✅ Login de usuários
- ✅ Registro de novos usuários
- ✅ Refresh tokens
- ✅ JWT (JSON Web Tokens)
- ✅ RBAC (Role-Based Access Control)
- ✅ Guards personalizados
- ✅ Decoradores de autorização

## Estrutura

```
auth/
├── application/
│   ├── dto/                    # Data Transfer Objects
│   ├── ports/                  # Interfaces/Contracts
│   ├── services/               # Services de aplicação
│   └── use-cases/              # Casos de uso
├── domain/
│   └── entities/               # Entidades de domínio
├── infrastructure/
│   ├── controllers/            # Controladores HTTP
│   ├── repositories/           # Implementações Prisma
│   ├── services/                # Serviços de infraestrutura
│   └── decorators/             # Decoradores personalizados
├── guards/                      # Guards de autenticação
└── tests/                       # Testes do módulo
```

## Endpoints

### POST /api/auth/login
Login de usuário.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### POST /api/auth/register
Registro de novo usuário.

**Body:**
```json
{
  "email": "user@example.com",
  "name": "Nome do Usuário",
  "password": "password123"
}
```

### POST /api/auth/refresh
Renovar token de acesso.

**Body:**
```json
{
  "refreshToken": "token-here"
}
```

## Decoradores

- `@Public()`: Marca rota como pública (não requer autenticação)
- `@Roles(...roles)`: Define roles permitidos para a rota

## Guards

- `JwtAuthGuard`: Guard de autenticação JWT

## Casos de Uso

- `LoginUseCase`: Autenticação de usuário
- `RegisterUseCase`: Registro de novo usuário

## Testes

```bash
npm run test auth.controller.spec
```

