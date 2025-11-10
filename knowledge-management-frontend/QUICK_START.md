# 🚀 Quick Start Guide

## Passo 1: Instalar Dependências

```bash
cd C:\Desenvolvimento\MCPs\knowledge-management-frontend
npm install
```

## Passo 2: Configurar Ambiente

```bash
# Copiar arquivo de exemplo
copy .env.local.example .env.local

# Editar .env.local e configurar:
# NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Passo 3: Adicionar Pacotes Faltantes

```bash
# Instalar tailwindcss-animate
npm install tailwindcss-animate

# Instalar lucide-react se ainda não estiver
npm install lucide-react
```

## Passo 4: Iniciar Servidor

```bash
npm run dev
```

Acesse: http://localhost:2600

## 🎯 Estrutura Criada

✅ **Next.js 14** com App Router
✅ **TypeScript** configurado
✅ **TanStack Query** (React Query v5)
✅ **Axios** com interceptors JWT
✅ **ShadCN/UI** base components
✅ **Dark mode** como padrão
✅ **Hooks customizados** documentados:
  - `useAuth` - Autenticação JWT
  - `useChat` - Chat com IA
  - `useSearch` - Busca inteligente

## 📄 Páginas Criadas

- `/` - Home page
- `/auth/login` - Login
- `/chat` - Chat com IA (OpenAI)
- `/auth/register` - Registro (criar)
- `/search` - Busca (criar)
- `/workflows` - Workflows (criar)
- `/dashboard` - Dashboard (criar)
- `/knowledge-base` - Base de conhecimento (criar)

## 🎨 Componentes Disponíveis

- `Button` - Botões com variantes
- `Input` - Campos de entrada
- `Card` - Cards para conteúdo
- `Header` - Cabeçalho com navegação

## 📚 Próximos Passos

1. **Criar página de registro** em `app/auth/register/page.tsx`
2. **Criar página de busca** em `app/search/page.tsx`
3. **Criar dashboard** em `app/dashboard/page.tsx`
4. **Adicionar mais componentes UI** do ShadCN conforme necessário
5. **Implementar testes** com Jest
6. **Configurar SonarQube** para análise de qualidade

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format
```

## 📖 Documentação

- Hooks estão em `hooks/` com JSDoc completo
- Tipos em `types/`
- API helpers em `lib/`
- Componentes em `components/`

## 🤝 Integração com Backend

O frontend está configurado para se comunicar com o backend NestJS em:
`http://localhost:3001/api`

Certifique-se de que o backend está rodando antes de testar as funcionalidades.

## 💡 Dicas

- Use `cn()` helper para classes Tailwind condicionais
- Todos os hooks têm exemplos de uso na documentação JSDoc
- Dark mode é ativado por padrão via `next-themes`
- Axios interceptors renovam tokens automaticamente

---

**Happy Coding! 🎉**
