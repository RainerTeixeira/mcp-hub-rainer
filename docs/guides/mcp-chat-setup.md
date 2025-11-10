# Configuração MCP no Chat - Guia Completo

## 1. Configuração do Claude Desktop

### Localização do Arquivo de Configuração
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/claude/claude_desktop_config.json`

### Configuração Básica
```json
{
  "mcpServers": {
    "mcp-hub": {
      "command": "node",
      "args": ["C:\\Desenvolvimento\\MCPs\\dist\\server.js"],
      "env": {
        "NODE_ENV": "production",
        "MCP_CONFIG_PATH": "C:\\Desenvolvimento\\MCPs\\configs\\mcp-config.json"
      }
    },
    "database-viewer": {
      "command": "node",
      "args": ["C:\\Desenvolvimento\\MCPs\\dist\\src\\modules\\search\\search.service.js"],
      "env": {
        "DB_CONFIG": "C:\\Desenvolvimento\\MCPs\\configs\\mcp-db-viewer.json"
      }
    },
    "web-search": {
      "command": "node",
      "args": ["C:\\Desenvolvimento\\MCPs\\dist\\src\\modules\\search\\search.service.js"],
      "env": {
        "SEARCH_CONFIG": "C:\\Desenvolvimento\\MCPs\\configs\\mcp-web-search.json"
      }
    }
  }
}
```

## 2. Módulos Disponíveis

### Database Viewer MCP
- **Funcionalidades**: Visualização de esquemas, execução de queries, exploração de dados
- **Porta**: 3001
- **Autenticação**: admin/admin123

### Web Search MCP
- **Provedores**: DuckDuckGo, SearX, Brave
- **Funcionalidades**: Busca web, extração de conteúdo, sumarização
- **Cache**: Redis (opcional)

### Playwright MCP
- **Funcionalidades**: Automação de navegador, captura de tela, interação com páginas web
- **Porta**: 2500

## 3. Como Usar no Chat

### Comandos Disponíveis
- `@database` - Acessar funcionalidades do banco de dados
- `@search` - Realizar buscas na web
- `@browser` - Usar automação de navegador

### Exemplos de Uso
```
@database: Mostre as tabelas do banco de dados
@search: Busque informações sobre NestJS
@browser: Navegue até o site do GitHub e tire um print
```

## 4. Verificação da Configuração

### Teste de Conectividade
```bash
# Verificar se os serviços estão rodando
curl http://localhost:3001/health  # Database Viewer
curl http://localhost:2500/health  # Playwright
```

### Logs de Debug
```bash
# Verificar logs do MCP
tail -f C:\Desenvolvimento\MCPs\memory\execution-logs\mcp.log
```

## 5. Solução de Problemas

### Problemas Comuns
1. **Serviço não inicia**: Verificar se as portas estão livres
2. **Erro de conexão**: Verificar configuração de rede
3. **Permissões**: Executar como administrador se necessário

### Comandos de Diagnóstico
```bash
# Verificar processos MCP
netstat -an | findstr :3001
netstat -an | findstr :2500

# Verificar logs
type C:\Desenvolvimento\MCPs\memory\execution-logs\mcp.log
```

## 6. Personalização

### Adicionando Novos Módulos
1. Criar arquivo de configuração em `configs/`
2. Adicionar entrada no `claude_desktop_config.json`
3. Reiniciar Claude Desktop

### Configuração de Memória
- **Pasta**: `C:\Desenvolvimento\MCPs\memory`
- **Configuração**: `maxMemories: 1000`
- **Auto-save**: A cada 30 segundos
