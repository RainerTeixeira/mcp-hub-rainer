# Integration Tests

Esta pasta está reservada para testes de integração de componentes e módulos do frontend.

## Propósito

Testes de integração verificam como diferentes partes do sistema funcionam juntas:
- Integração entre múltiplos componentes React
- Fluxos completos de funcionalidades
- Integração com hooks e context providers
- Interações complexas de UI

## Diferença entre E2E e Integration

- **E2E (`test/e2e/`)**: Testa a aplicação completa (frontend + backend) em um navegador real
- **Integration (`test/integration/`)**: Testa componentes e módulos do frontend de forma isolada

## Exemplos de Testes de Integração

### 1. Fluxo de Autenticação com Context
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '@/components/providers';
import { LoginForm } from '@/components/forms';

test('login flow updates auth context', async () => {
  render(
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
  
  // ... teste aqui
});
```

### 2. Componente com Hooks e API
```typescript
import { renderHook } from '@testing-library/react';
import { useAuth } from '@/hooks/use-auth';

test('useAuth hook handles login correctly', async () => {
  const { result } = renderHook(() => useAuth());
  
  // ... teste aqui
});
```

## Ferramentas Sugeridas

- **React Testing Library**: Para renderizar e testar componentes
- **MSW (Mock Service Worker)**: Para mockar chamadas de API
- **Jest**: Para execução dos testes

## Setup Futuro

Para adicionar testes de integração, será necessário:

1. Instalar dependências:
```bash
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event
npm install -D msw
```

2. Configurar Jest:
```bash
# Criar jest.config.js na raiz
```

3. Adicionar scripts no package.json:
```json
{
  "scripts": {
    "test:integration": "jest test/integration"
  }
}
```

## Status

⚠️ **Em desenvolvimento** - Esta estrutura está pronta para receber testes de integração.

Por enquanto, utilize os testes E2E em `test/e2e/` para validar funcionalidades.

