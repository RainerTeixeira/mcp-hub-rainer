# 📜 Scripts do MCP Hub

> Coleção de scripts para gerenciamento e manutenção do MCP Hub

## 📋 Visão Geral

Este diretório contém scripts essenciais para operação, manutenção e desenvolvimento do MCP Hub. Os scripts estão organizados por funcionalidade para facilitar a navegação e manutenção.

## 🗂 Estrutura de Diretórios

```
scripts/
├── database/                # Scripts de banco de dados
│   ├── backup/              # Backups do banco de dados
│   ├── migrations/          # Migrações manuais
│   ├── database-migrator.sh # Script de migração
│   ├── list-all-data.sql    # Consulta todos os dados
│   ├── list-data.js         # Lista dados via Prisma
│   ├── list-tables-simple.sql # Lista tabelas
│   └── migrate.ts           # Executa migrações
├── project/                 # Gerenciamento de projetos
│   ├── legacy-project-migrator.ts # Migração de projetos
│   ├── project-backup-manager.ts  # Gerenciador de backups
│   └── project-scaffolder.ts      # Criação de projetos
├── services/                # Controle de serviços
│   ├── mcp-manager.ts       # Gerenciador MCP
│   ├── mcp-service-manager.ts # Gerenciador de serviços
│   └── start-mcp-services.ps1 # Inicializador
├── setup/                   # Configuração
│   ├── environment-initializer.ts # Inicialização
│   ├── post-install-setup.ts     # Pós-instalação
│   ├── setup-db.ps1         # Configuração do banco
│   ├── setup-env.ps1        # Variáveis de ambiente
│   └── setup-mcp-chat.ps1   # Configuração do chat
└── utils/                   # Utilitários
    └── config-validator.ts  # Validação de configuração
```

## 🚀 Guia Rápido

### 🔄 Iniciando o Ambiente

```bash
# Configurar ambiente
.\scripts\setup\setup-env.ps1

# Iniciar serviços
.\scripts\services\start-mcp-services.ps1
```

### 🗄 Gerenciamento de Banco de Dados

```bash
# Listar tabelas (SQL puro)
npx prisma db execute --file=scripts/database/list-tables-simple.sql

# Ver dados (via Prisma)
node scripts/database/list-data.js

# Executar migrações
npx tsx scripts/database/migrate.ts
```

## 📚 Documentação Detalhada

### 🗃 Banco de Dados

#### `database-migrator.sh`
- **Descrição**: Gerencia migrações do banco de dados
- **Uso**: `./scripts/database/database-migrator.sh [comando]`
- **Comandos**:
  - `up`: Aplica migrações pendentes
  - `down`: Reverte a última migração
  - `create [nome]`: Cria nova migração

#### `migrate.ts`
- **Descrição**: Executa migrações do Prisma
- **Uso**: `npx tsx scripts/database/migrate.ts`

### 🏗 Gerenciamento de Projetos

#### `project-scaffolder.ts`
- **Descrição**: Criação de novos projetos
- **Uso**: `npx tsx scripts/project/project-scaffolder.ts`

#### `project-backup-manager.ts`
- **Descrição**: Gerencia backups de projetos
- **Uso**: `npx tsx scripts/project/project-backup-manager.ts`

### ⚙️ Serviços

#### `mcp-service-manager.ts`
- **Descrição**: Gerencia serviços do MCP
- **Uso**: `npx tsx scripts/services/mcp-service-manager.ts [comando]`

#### `start-mcp-services.ps1`
- **Descrição**: Inicia todos os serviços
- **Uso**: `.\scripts\services\start-mcp-services.ps1`

### 🔧 Configuração

#### `environment-initializer.ts`
- **Descrição**: Inicializa ambiente
- **Uso**: `npx tsx scripts/setup/environment-initializer.ts`

#### `setup-db.ps1`
- **Descrição**: Configura banco de dados
- **Uso**: `.\scripts\setup\setup-db.ps1`

## 🛠 Desenvolvimento

### Adicionando Novos Scripts

1. Crie o script na pasta apropriada
2. Adicione documentação JSDoc/TSDoc
3. Atualize este README
4. Teste localmente
5. Faça um PR com as alterações

### Padrões de Código

- **TypeScript**:
  - Use tipagem estrita
  - Siga as regras do ESLint/Prettier
  - Documente com JSDoc

- **Scripts Shell**:
  - Use `#!/usr/bin/env bash`
  - Valide com ShellCheck
  - Documente argumentos e saídas

## 📄 Licença

Todos os scripts estão sob a [Licença MIT](LICENSE).
