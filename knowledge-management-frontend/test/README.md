# Frontend Tests

Esta pasta contém todos os testes do frontend do Knowledge Management System.

## Estrutura

```
test/
├── e2e/                    # Testes end-to-end com Playwright
│   ├── integration.spec.ts # Testes de integração frontend-backend
│   ├── auth.spec.ts        # Testes de autenticação
│   └── api-smoke.spec.ts   # Testes de smoke da API
├── helpers/                # Funções auxiliares para testes
└── integration/            # Testes de integração de componentes
```

## Executando os Testes

### Testes E2E (Playwright)

```bash
# Rodar todos os testes e2e
npm run e2e

# Rodar com interface visual
npm run e2e:ui

# Rodar com navegador visível
npm run e2e:headed

# Ver relatório dos testes
npm run e2e:report

# Rodar testes de integração backend-frontend
npm run e2e:backend
```

### Configuração

Os testes E2E utilizam as seguintes variáveis de ambiente:

- `BACKEND_URL`: URL do backend (padrão: `http://localhost:2500/api`)
- `FRONTEND_URL`: URL do frontend (padrão: `http://localhost:2600`)
- `E2E_BASE_URL`: URL base para o Playwright (padrão: `http://localhost:2600`)

## Convenções

1. **Arquivos de teste**: Use a extensão `.spec.ts` para testes E2E
2. **Organização**: Agrupe testes relacionados em `describe` blocks
3. **Nomes descritivos**: Use nomes claros que descrevam o comportamento testado
4. **Isolamento**: Cada teste deve ser independente e não depender de outros

## Adicionando Novos Testes

### Teste E2E

Crie um novo arquivo em `test/e2e/` com o sufixo `.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('should do something', async ({ page }) => {
    await page.goto('/');
    // ... seu teste aqui
  });
});
```

### Helpers

Adicione funções auxiliares reutilizáveis em `test/helpers/`:

```typescript
// test/helpers/auth-helper.ts
export async function loginUser(page: Page, email: string, password: string) {
  await page.goto('/auth/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
}
```

## Melhores Práticas

1. **Use seletores semânticos**: Prefira `getByRole`, `getByLabel`, `getByText`
2. **Aguarde elementos**: Use `waitFor` quando necessário
3. **Screenshots e vídeos**: Configurados para falhas automaticamente
4. **Timeout adequado**: Ajuste timeouts conforme necessário
5. **Cleanup**: Limpe dados de teste após execução quando possível

## Troubleshooting

### Teste falha com timeout

- Verifique se o frontend e backend estão rodando
- Aumente o timeout no `playwright.config.ts`
- Verifique a conexão de rede

### Seletores não encontrados

- Use o Playwright Inspector: `npx playwright test --debug`
- Verifique se o elemento está visível na página
- Tente seletores alternativos

### Backend não disponível

- Confirme que o backend está rodando na porta 2500
- Verifique as variáveis de ambiente
- Teste o endpoint manualmente: `curl http://localhost:2500/api/health`

