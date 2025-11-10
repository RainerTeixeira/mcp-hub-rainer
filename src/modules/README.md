# 📦 Modules

This directory contains all feature modules of the MCP Hub application.

## 🏗️ Module Structure

Each module follows Clean Architecture principles with a consistent structure:

```
${moduleName}/
├── application/              # Application layer
│   ├── services/            # Business logic services
│   └── use-cases/           # Specific use cases
├── domain/                  # Domain layer
│   ├── entities/            # Domain entities
│   ├── value-objects/       # Value objects
│   └── interfaces/          # Domain interfaces
├── infrastructure/          # Infrastructure layer
│   ├── controllers/         # HTTP controllers
│   ├── repositories/        # Data access layer
│   ├── dto/                # Data Transfer Objects
│   └── mappers/            # Entity-DTO mappers
├── tests/                  # Module tests
│   ├── unit/               # Unit tests
│   ├── integration/        # Integration tests
│   └── e2e/                # End-to-end tests
└── ${moduleName}.module.ts  # Module definition
```

## 📚 Available Modules

### 1. **auth** - Authentication & Authorization

**Purpose**: Handle user authentication and authorization.

**Features**:
- JWT-based authentication
- Refresh token mechanism
- Role-Based Access Control (RBAC)
- Password hashing with bcrypt
- Guards and decorators

**Endpoints**:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

**See**: [auth/README.md](./auth/README.md)

---

### 2. **users** - User Management

**Purpose**: Manage user accounts and profiles.

**Features**:
- User CRUD operations
- Profile management
- Role management
- User search and filtering

**Endpoints**:
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

**See**: [users/README.md](./users/README.md)

---

### 3. **ai** - AI-Powered Code Analysis

**Purpose**: Provide AI-powered code analysis and suggestions.

**Features**:
- Code analysis with AI
- Code metrics calculation
- Suggestions and improvements
- Integration with MCP servers

**Endpoints**:
- `POST /api/ai/analyze` - Analyze code
- `GET /api/ai/metrics/:id` - Get analysis metrics
- `GET /api/ai/suggestions/:id` - Get suggestions

**See**: [ai/README.md](./ai/README.md)

---

### 4. **workflows** - Workflow Management

**Purpose**: Manage approval workflows and automated processes.

**Features**:
- Approval workflows
- Notification system
- Automated processes
- Workflow templates

**Endpoints**:
- `GET /api/workflows` - List workflows
- `POST /api/workflows` - Create workflow
- `POST /api/workflows/:id/approve` - Approve workflow
- `POST /api/workflows/:id/reject` - Reject workflow

**See**: [workflows/README.md](./workflows/README.md)

---

### 5. **search** - Search & Indexing

**Purpose**: Provide search functionality across multiple entities.

**Features**:
- Multi-entity search
- Content indexing
- Search history
- Advanced filtering

**Endpoints**:
- `GET /api/search` - Search across entities
- `GET /api/search/history` - Get search history
- `POST /api/search/index` - Index content

**See**: [search/README.md](./search/README.md)

---

### 6. **health** - Health Monitoring

**Purpose**: Monitor application health and status.

**Features**:
- Health check endpoints
- Database connection checks
- System status monitoring
- Readiness and liveness probes

**Endpoints**:
- `GET /api/health` - Basic health check
- `GET /api/health/db` - Database health
- `GET /api/health/ready` - Readiness probe
- `GET /api/health/live` - Liveness probe

**See**: [health/README.md](./health/README.md)

---

## 🎯 Module Development Guidelines

### Creating a New Module

1. **Generate module skeleton**:
   ```bash
   nest g module modules/my-module
   ```

2. **Create directory structure**:
   ```bash
   mkdir -p src/modules/my-module/{application,domain,infrastructure,tests}
   ```

3. **Follow Clean Architecture**:
   - Domain layer: Pure business logic
   - Application layer: Use cases and services
   - Infrastructure layer: Controllers, repositories, DTOs

4. **Add tests**:
   - Unit tests for services
   - Integration tests for repositories
   - E2E tests for controllers

5. **Document the module**:
   - Create README.md
   - Add JSDoc comments
   - Update this file

### Module Best Practices

- ✅ **Single Responsibility**: Each module should have one clear purpose
- ✅ **Loose Coupling**: Modules should be independent
- ✅ **High Cohesion**: Related functionality should be together
- ✅ **Dependency Injection**: Use NestJS DI system
- ✅ **Interface Segregation**: Define clear interfaces
- ✅ **Test Coverage**: Aim for 80%+ coverage

### Module Communication

Modules can communicate through:

1. **Direct imports**: For tightly coupled modules
2. **Events**: For loosely coupled modules
3. **Shared services**: Through common module

Example:
```typescript
// In users.module.ts
@Module({
  imports: [AuthModule], // Import other modules
  providers: [UsersService],
  exports: [UsersService], // Export for other modules
})
export class UsersModule {}
```

## 🧪 Testing Modules

Each module should have comprehensive tests:

```bash
# Test specific module
npm run test -- --testPathPattern=modules/auth

# Test all modules
npm run test:all

# Coverage for specific module
npm run test:cov -- --testPathPattern=modules/auth
```

## 📊 Module Dependencies

```mermaid
graph TD
    A[App Module] --> B[Auth Module]
    A --> C[Users Module]
    A --> D[AI Module]
    A --> E[Workflows Module]
    A --> F[Search Module]
    A --> G[Health Module]
    
    B --> C
    E --> C
    D --> C
    F --> C
```

## 🔗 Related Documentation

- [Source Code Structure](../README.md)
- [Common Utilities](../common/README.md)
- [Contributing Guide](../../docs/contributing/CONTRIBUTING.md)
- [API Documentation](../../docs/API_DOCUMENTATION.md)

