# Configuração do Code Intelligence MCP no Cursor IDE

Guia completo para configurar o servidor MCP Code Intelligence no Cursor IDE.

## 📋 Pré-requisitos

1. Docker instalado e rodando
2. API NestJS rodando (porta 4000)
3. Cursor IDE instalado

## 🚀 Início Rápido

### 1. Iniciar a API NestJS

```bash
# Iniciar a aplicação principal
docker-compose up -d app

# Ou localmente
npm run start:dev
```

### 2. Iniciar o Servidor MCP

**Windows (PowerShell):**
```powershell
.\scripts\mcp\start-code-intelligence.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/mcp/start-code-intelligence.sh
./scripts/mcp/start-code-intelligence.sh
```

**Ou manualmente:**
```bash
docker-compose --profile mcp up -d code-intelligence-mcp
```

### 3. Configurar no Cursor IDE

#### Opção A: Via Docker (Recomendado)

Edite o arquivo de configuração do Cursor:

**Windows:** `%APPDATA%\Cursor\User\globalStorage\cursor.mcp\mcp.json`  
**Mac:** `~/Library/Application Support/Cursor/User/globalStorage/cursor.mcp/mcp.json`  
**Linux:** `~/.config/Cursor/User/globalStorage/cursor.mcp/mcp.json`

Adicione:

```json
{
  "mcpServers": {
    "code-intelligence": {
      "command": "docker",
      "args": [
        "exec",
        "-i",
        "rainers-code-intelligence-mcp",
        "node",
        "/app/server.js"
      ],
      "env": {
        "NEXT_PUBLIC_API_URL": "http://host.docker.internal:4000",
        "API_PREFIX": "api"
      }
    }
  }
}
```

**Nota:** Se estiver rodando no Windows/Mac, use `host.docker.internal` em vez de `localhost` para acessar o host a partir do container.

#### Opção B: Local (stdio)

Se preferir rodar localmente sem Docker:

```json
{
  "mcpServers": {
    "code-intelligence": {
      "command": "node",
      "args": ["C:\\Desenvolvimento\\mcp-hub-rainer\\mcp\\code-intelligence\\server.js"],
      "env": {
        "NEXT_PUBLIC_API_URL": "http://localhost:4000",
        "API_PREFIX": "api"
      }
    }
  }
}
```

### 4. Reiniciar o Cursor IDE

Após configurar, reinicie o Cursor IDE para carregar o servidor MCP.

## 🧪 Verificar se está funcionando

1. Abra o Cursor IDE
2. Abra o chat (Ctrl+L ou Cmd+L)
3. Digite: "Analise o código em src/modules/ai/ai.module.ts"
4. O MCP deve responder com uma análise do código

## 🛠️ Ferramentas Disponíveis

### analyze_code
Analisa código com foco customizável.

**Exemplo de uso no chat:**
```
Analise o código em src/modules/users/users.service.ts focando em segurança
```

### refactor_code
Refatora código seguindo boas práticas.

**Exemplo:**
```
Refatore este código para melhorar performance: [cole o código]
```

### exec_command
Executa comandos shell de forma segura.

**Exemplo:**
```
Execute npm run test
```

## 🔧 Troubleshooting

### Servidor MCP não aparece no Cursor

1. Verifique se o container está rodando:
   ```bash
   docker ps | grep code-intelligence
   ```

2. Verifique os logs:
   ```bash
   docker logs rainers-code-intelligence-mcp
   ```

3. Verifique se a API está acessível:
   ```bash
   curl http://localhost:4000/api/health
   ```

### Erro de conexão com API

- **Windows/Mac:** Use `host.docker.internal` em vez de `localhost` na configuração do Cursor
- **Linux:** Use `172.17.0.1` ou o IP do host Docker

### Container não inicia

1. Verifique se há conflito de portas
2. Verifique os logs: `docker-compose --profile mcp logs code-intelligence-mcp`
3. Reconstrua a imagem: `docker-compose --profile mcp build code-intelligence-mcp`

## 📚 Recursos Adicionais

- [Documentação do MCP](https://modelcontextprotocol.io)
- [Documentação do Cursor MCP](https://docs.cursor.com/mcp)

## 🎯 Próximos Passos

Após configurar, você pode:

1. Usar análise de código em qualquer arquivo do projeto
2. Solicitar refatorações automáticas
3. Executar comandos via chat
4. Integrar com outros MCPs do projeto

