# 🔧 Common Utilities

This directory contains shared code and utilities used across all modules in the application.

## 📁 Structure

```
common/
├── cache/           # Caching utilities
├── constants/       # Application constants
├── decorators/      # Custom decorators
├── filters/         # Exception filters
├── interceptors/    # Request/response interceptors
├── middlewares/     # Custom middlewares
├── prisma/          # Prisma client and utilities
└── paths.ts         # Path utilities
```

## 📦 Components

### Cache (`cache/`)

Caching utilities for improving application performance.

**Purpose**: Provide caching mechanisms for frequently accessed data.

**Usage**:
```typescript
import { CacheService } from '@/common/cache';

// Use caching in your service
```

### Constants (`constants/`)

Application-wide constants and configuration values.

**Purpose**: Centralize constant values to avoid magic numbers/strings.

**Contents**:
- HTTP status codes
- Error messages
- Configuration keys
- Default values

**Usage**:
```typescript
import { HTTP_STATUS, ERROR_MESSAGES } from '@/common/constants';
```

### Decorators (`decorators/`)

Custom decorators for enhancing functionality.

**Purpose**: Provide reusable decorators for common patterns.

**Examples**:
- `@CurrentUser()` - Get current authenticated user
- `@Roles()` - Define required roles for endpoints
- `@Public()` - Mark endpoints as public (no auth required)

**Usage**:
```typescript
import { CurrentUser, Roles } from '@/common/decorators';

@Get('profile')
@Roles('USER', 'ADMIN')
getProfile(@CurrentUser() user: User) {
  return user;
}
```

### Filters (`filters/`)

Exception filters for handling errors globally.

**Purpose**: Provide consistent error handling across the application.

**Features**:
- HTTP exception filter
- Validation exception filter
- Prisma exception filter
- Global exception filter

**Usage**:
```typescript
import { HttpExceptionFilter } from '@/common/filters';

// Applied globally in main.ts
app.useGlobalFilters(new HttpExceptionFilter());
```

### Interceptors (`interceptors/`)

Request/response interceptors for cross-cutting concerns.

**Purpose**: Transform requests/responses, add logging, etc.

**Examples**:
- Logging interceptor
- Transform interceptor
- Timeout interceptor
- Cache interceptor

**Usage**:
```typescript
import { LoggingInterceptor } from '@/common/interceptors';

@UseInterceptors(LoggingInterceptor)
@Controller('users')
export class UsersController {}
```

### Middlewares (`middlewares/`)

Custom middlewares for request processing.

**Purpose**: Process requests before they reach route handlers.

**Examples**:
- Logger middleware
- CORS middleware
- Rate limiting middleware

**Usage**:
```typescript
import { LoggerMiddleware } from '@/common/middlewares';

export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
```

### Prisma (`prisma/`)

Prisma client and database utilities.

**Purpose**: Provide centralized database access.

**Contents**:
- Prisma service
- Database utilities
- Query helpers

**Usage**:
```typescript
import { PrismaService } from '@/common/prisma';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

### Paths (`paths.ts`)

Path utilities for consistent path handling.

**Purpose**: Provide utilities for working with file paths.

**Usage**:
```typescript
import { getProjectRoot, getUploadPath } from '@/common/paths';
```

## 🎯 Best Practices

### When to Add Code to Common

Add code to `common/` when:
- ✅ It's used by multiple modules
- ✅ It's a cross-cutting concern
- ✅ It's a utility function
- ✅ It's a shared constant

Don't add to `common/` when:
- ❌ It's module-specific logic
- ❌ It's business logic
- ❌ It's only used in one place

### Organizing Common Code

1. **Keep it focused**: Each subdirectory should have a single responsibility
2. **Document well**: Add JSDoc comments to exported functions
3. **Test thoroughly**: Common code should be well-tested
4. **Avoid circular dependencies**: Don't import from modules

## 🧪 Testing

Common utilities should have comprehensive unit tests:

```bash
# Test common utilities
npm run test -- --testPathPattern=common
```

## 📝 Adding New Common Code

1. Determine the appropriate subdirectory
2. Create the file with clear naming
3. Add JSDoc documentation
4. Export from index file (if applicable)
5. Write unit tests
6. Update this README

## 🔗 Related Documentation

- [Source Code Structure](../README.md)
- [Contributing Guide](../../docs/contributing/CONTRIBUTING.md)
- [Coding Standards](../../docs/contributing/CONTRIBUTING.md#coding-standards)

