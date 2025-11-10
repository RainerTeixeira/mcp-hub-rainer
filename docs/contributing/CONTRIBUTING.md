# Contributing to MCP Hub Rainer

First off, thank you for considering contributing to MCP Hub Rainer! 🎉

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)

---

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

---

## How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected vs actual behavior**
- **Screenshots** (if applicable)
- **Environment details** (OS, Node version, etc.)

### 💡 Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear title and description**
- **Use case and motivation**
- **Possible implementation** (optional)
- **Alternatives considered**

### 🔧 Code Contributions

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Ensure all tests pass
6. Submit a pull request

---

## Development Setup

### Prerequisites

- Node.js >= 20.0.0
- Docker & Docker Compose
- Git

### Setup Steps

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/mcp-hub-rainer.git
cd mcp-hub-rainer

# Add upstream remote
git remote add upstream https://github.com/rainerengineer/mcp-hub-rainer.git

# Install dependencies
npm install
cd knowledge-management-frontend && npm install && cd ..

# Setup environment
cp .env.example .env

# Start database
docker-compose up -d postgres

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed

# Start development server
npm run start:dev
```

---

## Coding Standards

### TypeScript

- Use **TypeScript** for all code
- Enable **strict mode**
- Avoid `any` type
- Use **interfaces** for object shapes
- Use **enums** for constants

### Code Style

We use **ESLint** and **Prettier** for code formatting:

```bash
# Lint code
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### Architecture

Follow **Clean Architecture** principles:

```
src/
├── application/     # Use cases, business logic
├── domain/         # Entities, value objects
├── infrastructure/ # External services
└── presentation/   # Controllers, DTOs
```

### Naming Conventions

- **Files**: `kebab-case.ts`
- **Classes**: `PascalCase`
- **Interfaces**: `PascalCase` (no `I` prefix)
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Private members**: `_camelCase`

### Best Practices

- ✅ Write self-documenting code
- ✅ Keep functions small and focused
- ✅ Use meaningful variable names
- ✅ Add comments for complex logic
- ✅ Follow SOLID principles
- ✅ Avoid code duplication (DRY)
- ✅ Handle errors properly
- ✅ Use dependency injection

---

## Commit Guidelines

We follow **Conventional Commits** specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding/updating tests
- `build`: Build system changes
- `ci`: CI/CD changes
- `chore`: Other changes

### Examples

```bash
feat(auth): add JWT refresh token support

Implement refresh token mechanism to improve security
and user experience.

Closes #123
```

```bash
fix(api): handle null values in user profile

Add null checks to prevent crashes when user profile
fields are missing.
```

### Rules

- Use **present tense** ("add" not "added")
- Use **imperative mood** ("move" not "moves")
- Keep **subject line** under 100 characters
- Reference **issues** in footer
- Add **breaking changes** in footer

---

## Pull Request Process

### Before Submitting

1. ✅ Update documentation
2. ✅ Add/update tests
3. ✅ Ensure all tests pass
4. ✅ Run linting and formatting
5. ✅ Update CHANGELOG.md
6. ✅ Rebase on latest main

### PR Checklist

```markdown
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Changelog updated
- [ ] All tests passing
- [ ] Code linted and formatted
- [ ] No merge conflicts
- [ ] Reviewed by maintainer
```

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How has this been tested?

## Screenshots (if applicable)

## Checklist
- [ ] Tests pass
- [ ] Code linted
- [ ] Documentation updated
```

### Review Process

1. Automated checks must pass
2. At least one maintainer approval required
3. No unresolved conversations
4. Up-to-date with main branch

---

## Testing Guidelines

### Test Coverage

Maintain **80%+ code coverage**:

```bash
npm run test:cov
```

### Test Types

#### Unit Tests

```typescript
describe('UserService', () => {
  it('should create a user', async () => {
    const user = await userService.create(createUserDto);
    expect(user).toBeDefined();
    expect(user.email).toBe(createUserDto.email);
  });
});
```

#### Integration Tests

```typescript
describe('AuthController (Integration)', () => {
  it('POST /auth/login should return JWT token', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200);

    expect(response.body.access_token).toBeDefined();
  });
});
```

#### E2E Tests

```typescript
test('user can login and access protected route', async ({ page }) => {
  await page.goto('http://localhost:2600/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('http://localhost:2600/dashboard');
});
```

### Test Best Practices

- ✅ Write tests before code (TDD)
- ✅ Test behavior, not implementation
- ✅ Use descriptive test names
- ✅ Follow AAA pattern (Arrange, Act, Assert)
- ✅ Mock external dependencies
- ✅ Test edge cases and errors
- ✅ Keep tests independent
- ✅ Use test fixtures

---

## Questions?

Feel free to:
- Open an issue
- Start a discussion
- Contact maintainers

---

**Thank you for contributing! 🙏**

