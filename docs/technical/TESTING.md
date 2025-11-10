# 🧪 Guia de Testes - Knowledge Management Hub

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Estrutura de Testes](#estrutura-de-testes)
- [Tipos de Testes](#tipos-de-testes)
- [Executando Testes](#executando-testes)
- [Cobertura de Código](#cobertura-de-código)
- [Boas Práticas](#boas-práticas)
- [CI/CD](#cicd)

## 🎯 Visão Geral

Este projeto utiliza **Jest** como framework de testes principal, com suporte completo para:

- ✅ **Unit Tests** - Testes unitários de funções e classes
- ✅ **Integration Tests** - Testes de integração entre módulos
- ✅ **E2E Tests** - Testes end-to-end da aplicação completa
- ✅ **Coverage Reports** - Relatórios de cobertura de código
- ✅ **CI/CD Integration** - Integração com GitHub Actions

## 📁 Estrutura de Testes

```
tests/
├── unit/                      # Testes unitários
│   ├── config/               # Testes de configuração
│   ├── modules/              # Testes de módulos
│   ├── workflows/            # Testes de workflows
│   ├── utils/                # Testes de utilitários
│   └── types/                # Testes de tipos
├── integration/              # Testes de integração
│   ├── auth/                # Integração de autenticação
│   ├── workflows/           # Integração de workflows
│   └── api/                 # Testes de API
├── e2e/                     # Testes end-to-end
│   └── scenarios/           # Cenários completos
├── jest.setup.ts            # Setup global dos testes
├── test-setup.ts            # Configurações adicionais
└── __mocks__/               # Mocks globais
```

## 🧩 Tipos de Testes

### Unit Tests (Testes Unitários)

Testam unidades isoladas de código (funções, classes, métodos).

```typescript
// tests/unit/utils/helpers.spec.ts
describe('Helpers', () => {
  it('should capitalize string', () => {
    const result = capitalize('hello');
    expect(result).toBe('Hello');
  });
});
```

**Convenções:**
- Arquivo: `*.spec.ts`
- Localização: `tests/unit/`
- Foco: Lógica isolada

### Integration Tests (Testes de Integração)

Testam interações entre múltiplos componentes.

```typescript
// tests/integration/auth/auth.int-spec.ts
describe('Auth Integration', () => {
  it('should register and login user', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'Test123!' })
      .expect(201);
      
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'Test123!' })
      .expect(200);
      
    expect(response.body.accessToken).toBeDefined();
  });
});
```

**Convenções:**
- Arquivo: `*.int-spec.ts`
- Localização: `tests/integration/`
- Foco: Fluxos entre módulos

### E2E Tests (Testes End-to-End)

Testam a aplicação completa de ponta a ponta.

```typescript
// tests/e2e/user-journey.e2e-spec.ts
describe('User Journey E2E', () => {
  it('should complete full user workflow', async () => {
    // 1. Register
    // 2. Login
    // 3. Create article
    // 4. Search article
    // 5. View dashboard
  });
});
```

**Convenções:**
- Arquivo: `*.e2e-spec.ts`
- Localização: `tests/e2e/`
- Foco: Cenários completos

## 🚀 Executando Testes

### Comandos Básicos

```bash
# Todos os testes
npm test

# Testes unitários
npm run test:unit

# Testes de integração
npm run test:integration

# Testes E2E
npm run test:e2e

# Modo watch (desenvolvimento)
npm run test:watch

# Com cobertura
npm run test:coverage

# Específico para CI/CD
npm run test:ci
```

### Executar Testes Específicos

```bash
# Por arquivo
npm test -- auth.spec.ts

# Por padrão
npm test -- --testNamePattern="should login"

# Por diretório
npm test -- tests/unit/modules/auth

# Com verbose
npm test -- --verbose

# Com debug
npm test -- --detectOpenHandles --forceExit
```

## 📊 Cobertura de Código

### Visualizar Cobertura

```bash
# Gerar relatório de cobertura
npm run test:coverage

# Abrir relatório HTML
open coverage/lcov-report/index.html
```

### Métricas de Cobertura

O projeto visa os seguintes thresholds:

- **Branches**: ≥ 70%
- **Functions**: ≥ 75%
- **Lines**: ≥ 80%
- **Statements**: ≥ 80%

### Verificar Cobertura Específica

```bash
# Cobertura de testes unitários
npm run test:coverage:unit

# Cobertura de testes de integração
npm run test:coverage:integration

# Cobertura de testes E2E
npm run test:coverage:e2e
```

## ✅ Boas Práticas

### 1. Nomenclatura

```typescript
// ✅ BOM - Descritivo e claro
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', () => {});
    it('should throw error when email already exists', () => {});
  });
});

// ❌ RUIM - Vago e confuso
describe('User', () => {
  it('works', () => {});
});
```

### 2. Arrange-Act-Assert (AAA)

```typescript
it('should calculate total price', () => {
  // Arrange (Preparar)
  const items = [
    { price: 10, quantity: 2 },
    { price: 5, quantity: 3 }
  ];
  
  // Act (Executar)
  const total = calculateTotal(items);
  
  // Assert (Verificar)
  expect(total).toBe(35);
});
```

### 3. Isolamento

```typescript
describe('Service Tests', () => {
  let service: MyService;
  
  beforeEach(() => {
    // Cria nova instância para cada teste
    service = new MyService();
  });
  
  afterEach(() => {
    // Limpa após cada teste
    jest.clearAllMocks();
  });
});
```

### 4. Mocking

```typescript
// Mock de dependências externas
jest.mock('@/lib/axios');

// Mock de funções
const mockFn = jest.fn().mockReturnValue('result');

// Mock de módulos
jest.mock('@/services/user', () => ({
  UserService: jest.fn().mockImplementation(() => ({
    findUser: jest.fn().mockResolvedValue({ id: 1, name: 'Test' })
  }))
}));
```

### 5. Testes Assíncronos

```typescript
// ✅ Com async/await
it('should fetch user', async () => {
  const user = await fetchUser(1);
  expect(user).toBeDefined();
});

// ✅ Com done callback
it('should call callback', (done) => {
  fetchUser(1, (user) => {
    expect(user).toBeDefined();
    done();
  });
});

// ✅ Com resolves/rejects
it('should resolve with data', () => {
  return expect(fetchUser(1)).resolves.toHaveProperty('id');
});
```

### 6. Dados de Teste

```typescript
// Use factories ou fixtures
const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  ...overrides
});

it('should work with mock user', () => {
  const user = createMockUser({ name: 'Custom Name' });
  // teste...
});
```

## 🔄 CI/CD

### GitHub Actions

O projeto está configurado com CI/CD automático:

```yaml
# .github/workflows/tests.yml
- Run tests on push to main/develop
- Run tests on pull requests
- Upload coverage reports
- Quality gate checks
- Security audits
```

### Pipeline de Testes

1. **Install** - Instala dependências
2. **Lint** - Verifica código
3. **Type Check** - Valida tipos TypeScript
4. **Unit Tests** - Executa testes unitários
5. **Integration Tests** - Executa testes de integração
6. **Coverage** - Gera relatório de cobertura
7. **Upload** - Envia para Codecov/SonarCloud
8. **Quality Gate** - Valida métricas de qualidade

### SonarCloud

Análise de qualidade integrada:

```bash
# Ver configuração
cat sonar-project.properties

# Executar localmente
npm run sonar
```

## 🐛 Debugging

### VSCode

Adicione ao `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--no-cache"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

### Comandos Úteis

```bash
# Debug específico
node --inspect-brk node_modules/.bin/jest tests/unit/auth.spec.ts

# Com logs detalhados
DEBUG=* npm test

# Identificar testes lentos
npm test -- --verbose --detectOpenHandles
```

## 📚 Recursos Adicionais

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://testingjavascript.com/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)

---

**Mantenha os testes atualizados e sempre escreva testes para novos recursos! 🚀**
