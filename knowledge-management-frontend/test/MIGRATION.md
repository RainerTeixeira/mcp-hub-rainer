# Migração da Estrutura de Testes

## 📋 Resumo

Esta migração reorganizou a estrutura de testes do frontend para seguir o mesmo padrão do backend, melhorando a organização e manutenibilidade.

## 🔄 Mudanças Realizadas

### Estrutura Antiga
```
knowledge-management-frontend/
├── tests-e2e/
│   ├── integration.spec.ts
│   ├── auth.spec.ts
│   └── api-smoke.spec.ts
└── test-results/
```

### Nova Estrutura
```
knowledge-management-frontend/
├── test/
│   ├── e2e/                    # Testes end-to-end
│   │   ├── integration.spec.ts
│   │   ├── auth.spec.ts
│   │   └── api-smoke.spec.ts
│   ├── helpers/                # Funções auxiliares
│   │   ├── index.ts
│   │   └── test-helpers.ts
│   ├── integration/            # Testes de integração (futuro)
│   ├── README.md              # Documentação dos testes
│   ├── test-config.ts         # Configuração centralizada
│   ├── tsconfig.json          # TypeScript config para testes
│   └── .eslintrc.json         # ESLint config para testes
├── tests-e2e/                 # ⚠️ Mantido para compatibilidade
└── test-results/              # Resultados dos testes (gitignored)
```

## 📝 Arquivos Criados

### 1. `test/e2e/` - Testes E2E
- **integration.spec.ts**: Testes de integração frontend-backend
- **auth.spec.ts**: Testes de autenticação
- **api-smoke.spec.ts**: Testes de smoke da API

### 2. `test/helpers/` - Funções Auxiliares
- **test-helpers.ts**: Funções utilitárias para testes
  - `loginUser()`: Login via UI
  - `getAccessToken()`: Obter token do localStorage
  - `setAccessToken()`: Definir token no localStorage
  - `clearAuth()`: Limpar autenticação
  - `generateUniqueEmail()`: Gerar email único
  - `waitForApiResponse()`: Aguardar resposta da API
  - `createUserViaApi()`: Criar usuário via API
  - `loginViaApi()`: Login via API

### 3. `test/test-config.ts` - Configuração Centralizada
Contém todas as configurações de teste:
- URLs da API e frontend
- Timeouts
- Credenciais de teste
- Thresholds de performance

### 4. Documentação
- **README.md**: Guia completo de como usar os testes
- **MIGRATION.md**: Este arquivo

## 🔧 Configurações Atualizadas

### `playwright.config.ts`
```typescript
// Antes
testDir: './tests-e2e',

// Depois
testDir: './test/e2e',
```

### `package.json`
```json
// Antes
"e2e:backend": "... playwright test tests-e2e/integration.spec.ts ..."

// Depois
"e2e:backend": "... playwright test test/e2e/integration.spec.ts ..."
```

### `tsconfig.json`
Adicionado path alias:
```json
"@/test/*": ["./test/*"]
```

## 🎯 Benefícios

1. **Organização Consistente**: Segue o mesmo padrão do backend
2. **Reutilização**: Helpers centralizados e reutilizáveis
3. **Manutenibilidade**: Código mais organizado e fácil de manter
4. **Escalabilidade**: Estrutura preparada para crescimento
5. **Documentação**: README detalhado para novos desenvolvedores

## 🚀 Executando os Testes

```bash
# Todos os testes E2E
npm run e2e

# Com interface visual
npm run e2e:ui

# Testes de integração backend-frontend
npm run e2e:backend
```

## ⚠️ Nota Importante

A pasta `tests-e2e/` original foi **mantida** para garantir compatibilidade. Os arquivos **não foram apagados**, apenas copiados para a nova estrutura. 

Se desejar remover a pasta antiga após validar que tudo funciona:

```bash
cd knowledge-management-frontend
rm -rf tests-e2e
```

## 📚 Próximos Passos

1. Adicionar testes de componentes em `test/integration/`
2. Adicionar mocks em `test/mocks/`
3. Criar fixtures reutilizáveis
4. Adicionar testes de acessibilidade
5. Integrar com CI/CD

## 🔍 Referências

- [Playwright Docs](https://playwright.dev)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- Estrutura do Backend: `../test/`

