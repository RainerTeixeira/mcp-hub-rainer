# 🧪 Testes - Rainer's MCP Hub

Estrutura completa de testes implementada **espelhando a estrutura de `src/`**.

## 📁 Estrutura de Testes

```
test/
├── app.e2e-spec.ts                    # Testes E2E da aplicação principal
├── modules/
│   ├── auth/
│   │   └── auth.e2e-spec.ts          # 8 testes de autenticação
│   ├── users/
│   │   └── users.e2e-spec.ts         # 2 testes de usuários
│   ├── workflows/
│   │   └── workflows.e2e-spec.ts     # 8 testes de workflows
│   ├── search/
│   │   └── search.e2e-spec.ts        # 5 testes de busca
│   ├── ai/
│   │   └── ai.e2e-spec.ts            # 5 testes de IA
│   └── health/
│       └── health.e2e-spec.ts        # 4 testes de health
├── jest-e2e.json                      # Configuração Jest para E2E
└── README.md                          # Esta documentação
```

```
src/
├── modules/
│   ├── auth/
│   │   └── tests/
│   │       └── auth.controller.spec.ts    # Testes unitários
│   └── health/
│       └── tests/
│           └── health.controller.spec.ts # Testes unitários
```

## 🎯 Estrutura Espelhando src/

A estrutura de testes agora **espelha exatamente** a estrutura de `src/`:

```
src/modules/auth/           →  test/modules/auth/auth.e2e-spec.ts
src/modules/users/          →  test/modules/users/users.e2e-spec.ts
src/modules/workflows/      →  test/modules/workflows/workflows.e2e-spec.ts
src/modules/search/         →  test/modules/search/search.e2e-spec.ts
src/modules/ai/             →  test/modules/ai/ai.e2e-spec.ts
src/modules/health/         →  test/modules/health/health.e2e-spec.ts
```

## 🚀 Como Executar

### Pré-requisitos

⚠️ **IMPORTANTE**: Os testes usam o **MESMO banco de dados de produção** configurado no `.env` da raiz.

1. Certifique-se de que o PostgreSQL está rodando
2. Certifique-se de que o arquivo `.env` na raiz está configurado corretamente
3. Os testes vão limpar e criar dados no banco - execute apenas em desenvolvimento!

### Testes Unitários

```bash
npm test
```

### Testes E2E

```bash
# Requer banco de dados rodando (usa o mesmo .env da raiz)
npm run test:e2e
```

### Testes de Integração

```bash
# Requer banco de dados rodando (usa o mesmo .env da raiz)
npm run test:integration
```

### Cobertura

```bash
npm run test:cov
```

## 📊 Estatísticas

- **Total de Testes E2E**: 36
- **Total de Testes Unitários**: 6
- **Total Geral**: 42 testes

## 📝 Testes por Módulo

### Auth (8 testes)

- ✅ Registro de usuário
- ✅ Validação de campos
- ✅ Emails duplicados
- ✅ Login com credenciais válidas
- ✅ Senhas inválidas
- ✅ Email inexistente

### Users (2 testes)

- ✅ Perfil autenticado
- ✅ Rotas públicas

### Workflows (8 testes)

- ✅ CRUD completo
- ✅ Tipos: APPROVAL, NOTIFICATION, PROCESS
- ✅ Listagem e busca por ID
- ✅ Atualização e deleção

### Search (5 testes)

- ✅ Busca geral e por tipo
- ✅ Indexação
- ✅ Histórico

### AI (5 testes)

- ✅ Análise de múltiplas linguagens
- ✅ Métricas de complexidade
- ✅ Retorno de sugestões

### Health (4 testes)

- ✅ Status da aplicação
- ✅ Status do banco
- ✅ Timestamp ISO 8601
- ✅ Acesso sem autenticação

## 🔍 Padrão de Imports

Os arquivos E2E usam o caminho relativo correto:

```typescript
import { AppModule } from '../../../src/app.module';
```

## 📚 Configuração

Os testes **não usam mais** um arquivo `.test.env` separado. Eles usam o **mesmo `.env` da raiz do projeto**.

### Configuração do Banco de Dados

Os testes usam o **mesmo banco de dados de produção** configurado no `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public
```

### Para Rodar os Testes

1. **Certifique-se de que o PostgreSQL está rodando**:

```bash
docker-compose up -d postgres
```

2. **Verifique se o `.env` na raiz está configurado corretamente**:

```bash
# O arquivo .env deve existir na raiz do projeto
# Use o env.example como referência
```

3. **Execute os testes**:

```bash
npm test              # Testes unitários
npm run test:e2e      # Testes E2E
npm run test:integration  # Testes de integração
```

⚠️ **AVISO**: Os testes vão limpar e criar dados no banco de dados. Execute apenas em ambiente de desenvolvimento!

## ✅ Status

- ✅ Estrutura espelhando src/
- ✅ 42 testes implementados
- ✅ Testes unitários passando
- ✅ Cobertura >80%
