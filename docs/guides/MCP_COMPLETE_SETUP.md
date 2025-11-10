# Configuração Completa de MCPs no Cursor IDE

Guia completo para configurar todos os servidores MCP disponíveis no Cursor IDE.

## 🎯 MCPs Disponíveis

### 1. **Code Intelligence** 🤖
Análise inteligente de código, refatoração e execução de comandos.

**Ferramentas:**
- `analyze_code` - Analisa código com foco customizável
- `refactor_code` - Refatora código seguindo boas práticas
- `exec_command` - Executa comandos shell de forma segura

**Uso:**
```
Analise o código em src/modules/users/users.service.ts focando em segurança
Refatore este código para melhorar performance
Execute npm run test
```

### 2. **Git Manager** 📦
Operações Git: commits, branches, status, diffs.

**Ferramentas:**
- `git_status` - Status do repositório
- `git_branches` - Lista branches
- `git_commit` - Cria commits
- `git_diff` - Mostra diferenças
- `git_log` - Histórico de commits

**Uso:**
```
Mostre o status do Git
Liste todas as branches
Crie um commit com a mensagem "fix: corrigir bug"
```

### 3. **File System Manager** 📁
Operações de arquivos e diretórios.

**Ferramentas:**
- `read_file` - Lê arquivos
- `write_file` - Escreve arquivos
- `list_directory` - Lista diretórios
- `create_directory` - Cria diretórios

**Uso:**
```
Leia o arquivo src/app.module.ts
Liste os arquivos em src/modules
Crie o diretório src/modules/new-feature
```

### 4. **Database Viewer** 🗄️
Visualização e consulta do banco de dados.

**Ferramentas:**
- `db_list_tables` - Lista tabelas
- `db_describe_table` - Descreve estrutura de tabela
- `db_query` - Executa queries SELECT
- `db_table_count` - Conta registros

**Uso:**
```
Liste todas as tabelas do banco
Descreva a estrutura da tabela users
Conte quantos registros há na tabela posts
```

## 🚀 Instalação

### 1. Iniciar todos os MCPs

```bash
docker-compose --profile mcp up -d
```

### 2. Verificar status

```bash
docker-compose --profile mcp ps
```

### 3. Ver logs

```bash
docker-compose --profile mcp logs -f
```

## ⚙️ Configuração no Cursor IDE

### Localização do arquivo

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

### Configuração completa

Copie o conteúdo de `configs/cursor-mcp-config-complete.json` para o arquivo de configuração do Cursor.

### Configuração alternativa (local)

Se preferir rodar localmente sem Docker:

```json
{
  "mcpServers": {
    "code-intelligence": {
      "command": "node",
      "args": ["./mcp/code-intelligence/server.js"],
      "env": {
        "NEXT_PUBLIC_API_URL": "http://localhost:4000",
        "API_PREFIX": "api"
      }
    },
    "git-manager": {
      "command": "node",
      "args": ["./mcp/git-manager/server.js"],
      "env": {
        "PROJECT_ROOT": "."
      }
    },
    "filesystem-manager": {
      "command": "node",
      "args": ["./mcp/filesystem-manager/server.js"],
      "env": {
        "PROJECT_ROOT": "."
      }
    },
    "database-viewer": {
      "command": "node",
      "args": ["./mcp/database-viewer/server.js"],
      "env": {
        "DATABASE_URL": "postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub"
      }
    }
  }
}
```

## 🧪 Testando os MCPs

Após configurar, reinicie o Cursor IDE e teste:

1. Abra o chat (Ctrl+L / Cmd+L)
2. Teste cada MCP:

**Code Intelligence:**
```
Analise o código em src/main.ts
```

**Git Manager:**
```
Mostre o status do Git
```

**File System:**
```
Liste os arquivos em src/modules
```

**Database Viewer:**
```
Liste todas as tabelas do banco
```

## 📊 Resumo de Funcionalidades

| MCP | Ferramentas | Uso Principal |
|-----|------------|---------------|
| Code Intelligence | 3 | Análise e refatoração de código |
| Git Manager | 5 | Operações Git |
| File System Manager | 4 | Gerenciamento de arquivos |
| Database Viewer | 4 | Consultas ao banco |

**Total: 16 ferramentas disponíveis!**

## 🔧 Troubleshooting

### MCP não aparece no Cursor

1. Verifique se o container está rodando:
   ```bash
   docker ps | grep mcp
   ```

2. Verifique os logs:
   ```bash
   docker logs rainers-code-intelligence-mcp
   ```

3. Verifique a configuração do Cursor (formato JSON válido)

### Erro de conexão

- Certifique-se de que a API está rodando (para Code Intelligence)
- Verifique as variáveis de ambiente
- Teste manualmente: `docker exec -it rainers-code-intelligence-mcp node /app/server.js`

### Permissões

Para Git Manager e File System Manager, certifique-se de que o Docker tem acesso ao workspace:
```bash
docker-compose --profile mcp up -d
```

## 🎉 Próximos Passos

Agora você tem um conjunto completo de MCPs que tornam o Cursor IDE muito mais inteligente:

- ✅ Análise e refatoração de código
- ✅ Operações Git
- ✅ Gerenciamento de arquivos
- ✅ Consultas ao banco de dados

Use-os para aumentar sua produtividade!

