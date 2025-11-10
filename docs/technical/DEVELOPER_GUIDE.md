# Guia do Desenvolvedor

## Introdução

Este guia fornece informações essenciais para desenvolvedores que trabalham no projeto Rainer Global MCP Knowledge HUB. Ele abrange configuração do ambiente, padrões de código, fluxo de trabalho de desenvolvimento e melhores práticas.

## Configuração do Ambiente

### Pré-requisitos

- Node.js (16.x ou superior)
- npm (8.x ou superior) ou Yarn
- Docker (20.10+) e Docker Compose (2.0+)
- Git

### Configuração Inicial

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/rainer-global-mcp-hub.git
   cd rainer-global-mcp-hub
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```

4. Inicie os serviços Docker:
   ```bash
   docker-compose up -d
   ```

5. Execute as migrações do banco de dados:
   ```bash
   npm run prisma:migrate
   ```

## Estrutura do Projeto

O projeto segue uma arquitetura modular baseada no framework NestJS:

- `src/modules/` - Módulos da aplicação (auth, users, workflows, etc.)
- `src/config/` - Configurações da aplicação
- `src/core/` - Funcionalidades centrais e compartilhadas
- `src/prisma/` - Serviço e configuração do Prisma ORM
- `src/utils/` - Utilitários e helpers

## Padrões de Código

### Estilo de Código

- Seguimos o [Guia de Estilo do TypeScript](https://google.github.io/styleguide/tsguide.html)
- Usamos ESLint e Prettier para garantir a consistência do código
- Commits devem seguir o padrão [Conventional Commits](https://www.conventionalcommits.org/)

### Padrões de Nomenclatura

- **Arquivos**: kebab-case (ex: `user-service.ts`)
- **Classes**: PascalCase (ex: `UserService`)
- **Métodos/Funções**: camelCase (ex: `getUserById`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `MAX_RETRY_COUNT`)
- **Interfaces**: PascalCase com prefixo I (ex: `IUserRepository`)
- **Tipos**: PascalCase (ex: `UserResponse`)

## Fluxo de Desenvolvimento

### Branches

- `main` - Código de produção
- `develop` - Código de desenvolvimento
- `feature/*` - Novas funcionalidades
- `bugfix/*` - Correções de bugs
- `hotfix/*` - Correções urgentes para produção

### Processo de Desenvolvimento

1. Crie uma branch a partir de `develop`:
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/nova-funcionalidade
   ```

2. Desenvolva e teste sua funcionalidade

3. Envie para revisão:
   ```bash
   git push origin feature/nova-funcionalidade
   ```

4. Crie um Pull Request para `develop`

5. Após aprovação, faça o merge

## Testes

### Tipos de Testes

- **Unitários**: Testam componentes isolados
- **Integração**: Testam a interação entre componentes
- **E2E**: Testam o fluxo completo da aplicação

### Executando Testes

```bash
# Testes unitários
npm run test

# Testes de integração
npm run test:integration

# Testes e2e
npm run test:e2e

# Cobertura de testes
npm run test:cov
```

## Documentação

### Documentação de Código

- Use JSDoc para documentar classes, métodos e funções
- Mantenha a documentação atualizada ao fazer alterações

### Documentação da API

- A documentação da API é gerada automaticamente usando Swagger
- Acesse em: http://localhost:2500/api/docs (ambiente de desenvolvimento)

## Implantação

### Ambientes

- **Desenvolvimento**: Para testes durante o desenvolvimento
- **Staging**: Para testes de integração e QA
- **Produção**: Ambiente de produção

### Processo de Implantação

1. Merge para `develop` (ambiente de desenvolvimento)
2. Testes automatizados e manuais
3. Merge para `main` (produção)
4. CI/CD executa a implantação automatizada

## Suporte e Contato

Para questões relacionadas ao desenvolvimento, entre em contato:

- **Email**: [seu.email@exemplo.com](mailto:seu.email@exemplo.com)
- **GitHub**: [@seu-usuario](https://github.com/seu-usuario)

## Recursos Adicionais

- [Documentação do NestJS](https://docs.nestjs.com/)
- [Documentação do Prisma](https://www.prisma.io/docs/)
- [Documentação do TypeScript](https://www.typescriptlang.org/docs/)