# 🎨 Knowledge Management Frontend

Frontend do **Sistema Avançado de Gerenciamento de Conhecimento Técnico e Profissional v4.0.0**

## 🚀 Stack Tecnológica

- **Next.js 14** (App Router) + TypeScript
- **ShadCN/UI** (dark-mode default)
- **TanStack Query** (React Query v5)
- **React Hook Form** + Zod v4
- **Axios** (com interceptors JWT)
- **Tailwind CSS**

## 📦 Instalação

```bash
# Instalar dependências
npm install

# ou
yarn install
```

## ⚙️ Configuração

1. Copie o arquivo `.env.local.example` para `.env.local`:

```bash
cp .env.local.example .env.local
```

2. Configure as variáveis de ambiente:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🏃 Execução

### Modo Desenvolvimento

```bash
npm run dev
# ou
yarn dev
```

Acesse: [http://localhost:2600](http://localhost:2600)

### Build de Produção

```bash
npm run build
npm run start
```

## 📂 Estrutura do Projeto

```
knowledge-management-frontend/
├── app/                    # App Router (Next.js 14)
│   ├── auth/              # Autenticação (login/registro)
│   ├── chat/              # Chat com IA
│   ├── knowledge-base/    # Base de conhecimento
│   ├── workflows/         # Workflows automatizados
│   ├── search/            # Busca inteligente
│   └── dashboard/         # Dashboard administrativo
├── components/            # Componentes React
│   ├── ui/               # Componentes UI reutilizáveis
│   ├── layout/           # Header, Sidebar, Footer
│   └── providers/        # Context Providers
├── hooks/                # Custom React Hooks (com JSDoc)
├── lib/                  # Utilitários (axios, auth, helpers)
├── types/                # Definições TypeScript
└── constants/            # Constantes globais
```

## 🎯 Funcionalidades

### ✅ Implementadas

- [x] Autenticação JWT (login/registro)
- [x] Chat com IA (OpenAI integration)
- [x] Sistema de busca inteligente
- [x] Base de componentes UI (ShadCN)
- [x] Hooks customizados documentados
- [x] Axios com interceptors JWT
- [x] TanStack Query configurado
- [x] Dark mode como padrão

### 🚧 Em Desenvolvimento

- [ ] Dashboard administrativo
- [ ] Workflows automatizados
- [ ] Base de conhecimento completa
- [ ] Testes unitários
- [ ] Integração SonarQube

## 🔧 Scripts Disponíveis

```bash
npm run dev          # Inicia servidor de desenvolvimento
npm run build        # Build de produção
npm run start        # Inicia servidor de produção
npm run lint         # Executa linter
npm run type-check   # Verifica tipos TypeScript
npm run format       # Formata código com Prettier
```

## 📚 Documentação dos Hooks

Todos os hooks customizados estão documentados com JSDoc. Exemplos:

### useAuth

```typescript
const { user, login, logout, isAuthenticated } = useAuth();
```

### useChat

```typescript
const { messages, sendMessage, isLoading } = useChat();
```

### useSearch

```typescript
const { search, results, isLoading } = useSearch();
```

## 🎨 Componentes UI

Baseados em ShadCN/UI com Tailwind CSS:

- Button
- Input
- Card
- Form
- Select
- Dialog
- ... e mais

## 🔐 Autenticação

O sistema utiliza JWT com refresh token automático via interceptors do Axios.

Fluxo:
1. Login → recebe `accessToken` e `refreshToken`
2. Tokens salvos no `localStorage`
3. Axios adiciona `Authorization: Bearer token` automaticamente
4. Em caso de 401, tenta refresh automático
5. Se falhar, redireciona para login

## 🌐 API Backend

Backend NestJS rodando em: `http://localhost:3001/api`

Endpoints principais:
- `/auth/login` - Login
- `/auth/register` - Registro
- `/auth/profile` - Perfil do usuário
- `/ai/process` - Processar prompt IA
- `/search` - Busca inteligente
- `/workflows` - Workflows

## 📄 Licença

MIT

---

Desenvolvido com ❤️ por Rainer Teixeira

## E2E Tests (Playwright)

Pré-requisitos:
- Backend rodando em http://localhost:2500 (npm run start:dev na raiz)
- Frontend rodando em http://localhost:2600 (npm run dev neste diretório)

Instalação (uma vez):
```bash
npm i -D @playwright/test
npx playwright install chromium
```

Executar testes:
```bash
# Em outro terminal (backend):
# na raiz do projeto
npm run start:dev

# Em outro terminal (frontend):
# neste diretório
npm run dev

# Em um terceiro terminal (frontend):
# neste diretório
npm run e2e
```

Opções úteis:
```bash
npm run e2e:headed   # roda com navegador visível
npm run e2e:ui       # UI do test runner
npm run e2e:report   # abre o relatório
```

Variáveis:
- E2E_BASE_URL: URL do app (padrão: http://localhost:2600)
- NEXT_PUBLIC_API_URL: URL da API (padrão: http://localhost:2500/api)

Estrutura dos testes:
- tests-e2e/auth.spec.ts – fluxo de registro/login/profile (UI + API)
- tests-e2e/api-smoke.spec.ts – smoke de health/auth/workflows (API)
