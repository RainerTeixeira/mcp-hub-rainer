# Sistema de Busca na Documentação e Código

Este guia explica como localizar informações rapidamente na documentação e no código.

## Índice Navegável

- Use `../index.md` como ponto de partida
- Seções principais:
  - Arquitetura: `../architecture/ARCHITECTURE.md`
  - API: `../api/API_DOCUMENTATION.md`
  - Integração: `../technical/FRONTEND_BACKEND_INTEGRATION.md`
  - Setup: `../setup/ENV_SETUP.md`, `../setup/INSTALL.md`
  - Estilo e testes: `../technical/STYLE_GUIDE.md`, `../technical/TESTING.md`
  - Módulos: `../modules/*`

## Busca por Palavras-chave

- Convenções:
  - Back-end: busque por nomes de módulos (`auth`, `users`, `ai`, `workflows`, `search`, `health`)
  - Prisma: busque por modelos (`User`, `Workflow`, `CodeAnalysis`, `Metric`, `SearchIndex`)
  - Front-end: busque por `lib/api`, `axios`, `TanStack`, `ShadCN`, `React Hook Form`

## Consultar Endpoints

- Acesse `../api/API_DOCUMENTATION.md` e filtre por seções
- Exemplos práticos com `curl` estão disponíveis em cada seção

## Atualizações e Manutenção

- Ao criar uma feature:
  - Adicione/atualize a seção correspondente em `../modules/<modulo>.md`
  - Se incluir endpoints, atualize `../api/API_DOCUMENTATION.md`
  - Se alterar fluxos, atualize `../architecture/ARCHITECTURE.md`

## Dicas

- Use pesquisa textual no editor com termos exatos de modelos/serviços
- Cross-links estão distribuídos entre os documentos para facilitar navegação