# 📁 Source Code Structure

This directory contains the main source code for the MCP Hub backend application.

## 🏗️ Architecture

The project follows **Clean Architecture** and **Domain-Driven Design (DDD)** principles with a modular structure.

```
src/
├── main.ts              # Application entry point
├── app.module.ts        # Root module
├── common/              # Shared code across modules
└── modules/             # Feature modules
```

## 📦 Modules

Each module follows the Clean Architecture pattern:

```
modules/${moduleName}/
├── application/          # Use cases and business logic
│   ├── services/        # Application services
│   └── use-cases/       # Specific use cases
├── domain/              # Domain layer
│   ├── entities/        # Domain entities
│   ├── value-objects/   # Value objects
│   └── interfaces/      # Domain interfaces
├── infrastructure/      # Infrastructure layer
│   ├── controllers/     # HTTP controllers
│   ├── repositories/    # Data access
│   ├── dto/            # Data Transfer Objects
│   └── mappers/        # Entity-DTO mappers
├── tests/              # Module-specific tests
│   ├── unit/           # Unit tests
│   ├── integration/    # Integration tests
│   └── e2e/            # End-to-end tests
└── ${moduleName}.module.ts  # Module definition
```

## 🔧 Common Directory

The `common/` directory contains shared code used across multiple modules:

- **cache/** - Caching utilities and services
- **constants/** - Application-wide constants
- **decorators/** - Custom decorators
- **filters/** - Exception filters
- **interceptors/** - Request/response interceptors
- **middlewares/** - Custom middlewares
- **prisma/** - Prisma client and database utilities

See [common/README.md](./common/README.md) for more details.

## 📚 Available Modules

### 1. **auth** - Authentication & Authorization
- JWT-based authentication
- Refresh token mechanism
- Role-Based Access Control (RBAC)
- Guards and decorators

### 2. **users** - User Management
- User CRUD operations
- Profile management
- Role management

### 3. **ai** - AI-Powered Code Analysis
- Code analysis with AI
- Metrics and suggestions
- Integration with MCP servers

### 4. **workflows** - Workflow Management
- Approval workflows
- Notification system
- Automated processes

### 5. **search** - Search & Indexing
- Multi-entity search
- Content indexing
- Search history

### 6. **health** - Health Monitoring
- Health check endpoints
- System status monitoring
- Database connection checks

## 🎯 Design Principles

### Clean Architecture Layers

1. **Domain Layer** (`domain/`)
   - Contains business entities and rules
   - No dependencies on external frameworks
   - Pure TypeScript/JavaScript

2. **Application Layer** (`application/`)
   - Contains use cases and business logic
   - Orchestrates domain entities
   - Defines interfaces for infrastructure

3. **Infrastructure Layer** (`infrastructure/`)
   - Implements interfaces defined by application layer
   - Contains controllers, repositories, DTOs
   - Handles external dependencies (database, HTTP, etc.)

### Dependency Rule

Dependencies point inward:
- Infrastructure → Application → Domain
- Domain has no dependencies
- Application depends only on Domain
- Infrastructure depends on Application and Domain

## 🧪 Testing Strategy

Each module contains its own tests:

- **Unit Tests**: Test individual components in isolation
- **Integration Tests**: Test module integration
- **E2E Tests**: Test complete user flows

Run tests:
```bash
# All tests
npm run test:all

# Unit tests only
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# With coverage
npm run test:cov
```

## 📝 Coding Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Enforced code quality rules
- **Prettier**: Consistent code formatting
- **Naming Conventions**:
  - Files: `kebab-case.ts`
  - Classes: `PascalCase`
  - Functions: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`

## 🔗 Related Documentation

- [Setup Guide](../docs/setup/SETUP_GUIDE.md)
- [Contributing Guide](../docs/contributing/CONTRIBUTING.md)
- [API Documentation](../docs/API_DOCUMENTATION.md)
- [Architecture Documentation](../docs/architecture/)

