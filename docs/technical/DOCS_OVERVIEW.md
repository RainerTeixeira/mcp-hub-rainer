# 📚 Rainer's MCP Knowledge Hub — Documentação

Documentação oficial e refatorada do projeto, cobrindo 100% da base de código atual, com estrutura navegável, consistente e fácil de manter.

Esta documentação cobre:
- Estrutura do código (backend NestJS + frontend Next.js)
- Funcionalidades implementadas e fluxos principais
- APIs públicas com exemplos
- Configuração, execução e implantação
- Padrões de código e convenções
- Sistema de busca e índice navegável

Use este arquivo como índice para acessar cada seção.

## Índice Navegável

- Visão Geral
  - `../architecture/ARCHITECTURE.md` — Arquitetura e fluxos de dados (Mermaid)
  - `FRONTEND_BACKEND_INTEGRATION.md` — Integração frontend ↔ backend
  - `DEVELOPER_GUIDE.md` — Guia do desenvolvedor
  - `KNOWN_ISSUES.md` — Diferenças conhecidas e limitações

- Backend (NestJS)
  - `../api/API_DOCUMENTATION.md` — Endpoints, modelos e exemplos
  - `../modules/` — Documentação de cada módulo backend
    - `../modules/auth.md`
    - `../modules/users.md`
    - `../modules/ai.md`
    - `../modules/search.md`
    - `../modules/workflows.md`
    - `../modules/health.md`

- Frontend (Next.js 14)
  - `../knowledge-management-frontend/README.md` — Stack e estrutura do app
  - `../knowledge-management-frontend/QUICK_START.md` — Início rápido
  - `../knowledge-management-frontend/sonarqube/docs/SETUP.md` — Qualidade e análise estática

- Configuração e Execução
  - `../setup/ENV_SETUP.md` — Variáveis de ambiente completas
  - `../setup/ENV_CONFIGURATION_SUMMARY.md` — Resumo de configuração
  - `../setup/INSTALL.md` — Instalação local e com Docker
  - `Dockerfile` e `docker-compose.yml` — Infra de execução

- Qualidade, Testes e Estilo
  - `TESTING.md` — Como rodar testes e cobertura
  - `STYLE_GUIDE.md` — Padrões de código (NestJS/Next.js/TypeScript)
  - `.eslintrc.json`, `.prettierrc` e configs relacionadas

- Referências
  - `../guides/FAQ.md` — Perguntas frequentes
  - `changelog/CHANGELOG.md` — Alterações e versões
  - `../guides/SEARCH.md` — Sistema de busca na documentação e código

## Como manter atualizado

- Toda nova funcionalidade deve incluir:
  - Atualização de `../api/API_DOCUMENTATION.md` (novos endpoints e exemplos)
  - Atualização de `../architecture/ARCHITECTURE.md` (se alterar fluxos/integrações)
  - README do módulo (em `src/modules/<modulo>/README.md`)
  - Se afetar o frontend, atualizar `../knowledge-management-frontend/README.md`

- Padronize commits e PRs com referências aos arquivos de docs alterados.

## Status e versões

- Backend: NestJS + Fastify com Swagger e Prisma
- Frontend: Next.js 14 (App Router), TanStack Query, ShadCN/UI
- Banco de dados: PostgreSQL via Prisma

Ver `../architecture/ARCHITECTURE.md` para detalhes e diagramas.