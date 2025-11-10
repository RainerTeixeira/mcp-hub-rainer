# Configuração Global de MCPs para Cursor IDE

Guia para configurar os MCPs como serviços globais via Docker que fornecem inteligência ao Cursor IDE.

## 🎯 Visão Geral

Os MCPs são servidores globais que rodam via Docker e fornecem serviços inteligentes ao Cursor IDE, independente do projeto que você está trabalhando.

## 🚀 Início Rápido

### 1. Configurar variáveis de ambiente

Copie `env.example` para `.env` e configure:

```bash
cp env.example .env
```

**Variáveis essenciais:**
```env
# Obrigatório para Code Intelligence MCP
OPENAI_API_KEY=sk-your-key-here

# Caminho do projeto (ajuste conforme seu sistema)
PROJECT_ROOT=C:\Desenvolvimento\mcp-hub-rainer

# URL da API
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 2. Iniciar todos os MCPs

```bash
docker-compose --profile mcp up -d
```

### 3. Configurar no Cursor IDE

**Windows:**
```
%APPDATA%\Cursor\User\globalStorage\cursor.mcp\mcp.json
```

**Mac:**
```
~/Library/Application Support/Cursor/User/globalStorage/cursor.mcp/mcp.json
```

**Linux:**
```
~/.config/Cursor/User/globalStorage/cursor.mcp/mcp.json
```

Copie o conteúdo de `configs/cursor-mcp-config-complete.json` para o arquivo acima.

### 4. Reiniciar o Cursor IDE

Pronto! Os MCPs estão disponíveis globalmente.

## 📋 MCPs Disponíveis

### 🤖 Code Intelligence
- Análise de código com IA
- Refatoração automática
- Execução de comandos

**Requisitos:** `OPENAI_API_KEY`, API rodando em `http://localhost:5000`

### 📦 Git Manager
- Status do repositório
- Gerenciamento de branches
- Criação de commits
- Visualização de diffs
- Histórico de commits

**Requisitos:** `PROJECT_ROOT` apontando para o projeto

### 📁 File System Manager
- Leitura de arquivos
- Escrita de arquivos
- Listagem de diretórios
- Criação de diretórios

**Requisitos:** `PROJECT_ROOT` apontando para o projeto

### 🗄️ Database Viewer
- Listagem de tabelas
- Descrição de estruturas
- Execução de queries SELECT
- Contagem de registros

**Requisitos:** Banco PostgreSQL rodando

## 🔧 Configuração Avançada

### Ajustar PROJECT_ROOT

No `.env`, ajuste conforme seu sistema:

**Windows:**
```env
PROJECT_ROOT=C:\Desenvolvimento\mcp-hub-rainer
```

**Linux/Mac:**
```env
PROJECT_ROOT=/home/user/projects/mcp-hub-rainer
```

### Ajustar URL da API

Se a API estiver em outra porta:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
PORT=5000
```

### Configuração Manual no Cursor

Se preferir configurar manualmente, use este template:

```json
{
  "mcpServers": {
    "code-intelligence": {
      "command": "docker",
      "args": ["exec", "-i", "rainers-code-intelligence-mcp", "node", "/app/server.js"],
      "env": {
        "NEXT_PUBLIC_API_URL": "http://localhost:5000",
        "API_PREFIX": "api"
      }
    },
    "git-manager": {
      "command": "docker",
      "args": ["exec", "-i", "rainers-git-manager-mcp", "node", "/app/server.js"],
      "env": {
        "PROJECT_ROOT": "C:\\Desenvolvimento\\mcp-hub-rainer"
      }
    },
    "filesystem-manager": {
      "command": "docker",
      "args": ["exec", "-i", "rainers-filesystem-manager-mcp", "node", "/app/server.js"],
      "env": {
        "PROJECT_ROOT": "C:\\Desenvolvimento\\mcp-hub-rainer"
      }
    },
    "database-viewer": {
      "command": "docker",
      "args": ["exec", "-i", "rainers-database-viewer-mcp", "node", "/app/server.js"],
      "env": {
        "DATABASE_URL": "postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub"
      }
    }
  }
}
```

## 🧪 Verificar se está funcionando

### 1. Verificar containers

```bash
docker-compose --profile mcp ps
```

Todos devem estar com status "Up".

### 2. Verificar logs

```bash
docker-compose --profile mcp logs -f
```

### 3. Testar no Cursor

Abra o chat no Cursor (Ctrl+L) e teste:

```
Analise o código em src/main.ts
Mostre o status do Git
Liste as tabelas do banco
```

## 🔄 Comandos Úteis

```bash
# Iniciar todos os MCPs
docker-compose --profile mcp up -d

# Parar todos os MCPs
docker-compose --profile mcp stop

# Reiniciar todos os MCPs
docker-compose --profile mcp restart

# Ver logs
docker-compose --profile mcp logs -f

# Reconstruir imagens
docker-compose --profile mcp build --no-cache

# Remover tudo
docker-compose --profile mcp down
```

## 🛠️ Troubleshooting

### MCP não aparece no Cursor

1. Verifique se os containers estão rodando:
   ```bash
   docker ps | grep mcp
   ```

2. Verifique a configuração do Cursor (JSON válido)

3. Reinicie o Cursor IDE

### Erro de conexão com API

- Verifique se a API está rodando: `curl http://localhost:5000/api/health`
- Verifique `NEXT_PUBLIC_API_URL` no `.env`

### Erro de permissões (Git/File System)

- Verifique se `PROJECT_ROOT` está correto
- Verifique permissões do diretório no Docker

### Erro de banco de dados

- Verifique se o PostgreSQL está rodando
- Verifique `DATABASE_URL` no `.env`
- Teste conexão: `docker exec -it rainers-mcp-hub-postgres psql -U postgres -d rainers_mcp_hub`

## 📚 Documentação Adicional

- [Guia Completo de MCPs](./MCP_COMPLETE_SETUP.md)
- [Quick Start](./MCP_QUICK_START.md)
- [Docker Compose Guide](../docker/DOCKER_COMPOSE_GUIDE.md)

