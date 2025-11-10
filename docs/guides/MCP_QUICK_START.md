# 🚀 MCP Quick Start

Guia rápido para começar a usar todos os MCPs.

## ⚡ Início Rápido (3 passos)

### 1. Iniciar todos os MCPs

**Windows:**
```powershell
.\scripts\mcp\start-all-mcps.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/mcp/start-all-mcps.sh
./scripts/mcp/start-all-mcps.sh
```

**Ou manualmente:**
```bash
docker-compose --profile mcp up -d
```

### 2. Configurar no Cursor

Copie o conteúdo de `configs/cursor-mcp-config-complete.json` para:
- **Windows:** `%APPDATA%\Cursor\User\globalStorage\cursor.mcp\mcp.json`
- **Mac:** `~/Library/Application Support/Cursor/User/globalStorage/cursor.mcp/mcp.json`
- **Linux:** `~/.config/Cursor/User/globalStorage/cursor.mcp/mcp.json`

### 3. Reiniciar o Cursor IDE

Pronto! Agora você tem acesso a 16 ferramentas inteligentes.

## 🎯 MCPs Disponíveis

| MCP | Ferramentas | Descrição |
|-----|------------|-----------|
| 🤖 **Code Intelligence** | 3 | Análise, refatoração e execução de comandos |
| 📦 **Git Manager** | 5 | Operações Git (status, commit, branch, diff, log) |
| 📁 **File System** | 4 | Leitura, escrita e listagem de arquivos |
| 🗄️ **Database Viewer** | 4 | Consultas e visualização do banco |

## 💡 Exemplos de Uso

### Code Intelligence
```
Analise o código em src/modules/users/users.service.ts
Refatore este código para melhorar performance
Execute npm run test
```

### Git Manager
```
Mostre o status do Git
Liste todas as branches
Crie um commit com a mensagem "feat: nova funcionalidade"
```

### File System
```
Leia o arquivo package.json
Liste os arquivos em src/modules
Crie o diretório src/modules/new-feature
```

### Database Viewer
```
Liste todas as tabelas do banco
Descreva a estrutura da tabela users
Conte quantos registros há na tabela posts
```

## 🔧 Comandos Úteis

```bash
# Ver status
docker-compose --profile mcp ps

# Ver logs
docker-compose --profile mcp logs -f

# Parar todos
docker-compose --profile mcp stop

# Reiniciar
docker-compose --profile mcp restart

# Remover
docker-compose --profile mcp down
```

## 📚 Documentação Completa

Para mais detalhes, veja: [MCP_COMPLETE_SETUP.md](./MCP_COMPLETE_SETUP.md)

