# Code Intelligence MCP Server

Servidor MCP global para análise inteligente de código, refatoração e execução de comandos.

## Funcionalidades

- ✅ **Análise de código inteligente** - Conecta-se à API NestJS para análise contextual
- ✅ **Refatoração de código** - Refatoração automática seguindo boas práticas
- ✅ **Execução de comandos** - Execução segura de comandos shell
- ✅ **Contexto da stack** - Entende automaticamente sua stack via API

## Instalação

### Via Docker (Recomendado)

```bash
# Iniciar o servidor MCP
docker-compose --profile mcp up -d code-intelligence-mcp

# Verificar se está rodando
docker ps | grep code-intelligence
```

### Local

```bash
cd mcp/code-intelligence
npm install
npm start
```

## Configuração no Cursor IDE

### Opção 1: Via Docker (Recomendado)

Adicione ao arquivo de configuração do Cursor (`~/.cursor/mcp.json` ou similar):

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
        "NEXT_PUBLIC_API_URL": "http://localhost:5000",
        "API_PREFIX": "api"
      }
    }
  }
}
```

### Opção 2: Local (stdio)

```json
{
  "mcpServers": {
    "code-intelligence": {
      "command": "node",
      "args": ["./mcp/code-intelligence/server.js"],
      "env": {
        "NEXT_PUBLIC_API_URL": "http://localhost:5000",
        "API_PREFIX": "api"
      }
    }
  }
}
```

## Variáveis de Ambiente

- `NEXT_PUBLIC_API_URL` - URL da API NestJS (padrão: http://localhost:5000)
- `API_PREFIX` - Prefixo da API (padrão: api)

**Nota**: O sistema usa a IA integrada do Cursor IDE por padrão. Não é necessária configuração adicional.

## Ferramentas Disponíveis

### analyze_code
Analisa código com foco customizável (security, performance, architecture, best-practices, all).

### refactor_code
Refatora código seguindo boas práticas da stack.

### exec_command
Executa comandos shell de forma segura (npm, prisma, git, etc).

## Uso

Após configurar no Cursor, você pode usar:

```
Analise o código em src/modules/users/users.service.ts focando em segurança
```

```
Refatore este código para melhorar performance
```

```
Execute npm run test
```

## Troubleshooting

### Servidor não inicia
- Verifique se a API NestJS está rodando em `http://localhost:5000`
- Verifique as variáveis de ambiente
- Veja os logs: `docker logs rainers-code-intelligence-mcp`

### Erro de conexão com API
- Certifique-se de que o container `app` está rodando
- Verifique a URL da API nas variáveis de ambiente
- Teste a API manualmente: `curl http://localhost:5000/api/health`

## Sobre a IA

O sistema usa a **IA integrada do Cursor IDE** por padrão:
- ✅ Sem custo adicional
- ✅ Sem configuração necessária
- ✅ Contexto completo do projeto
- ✅ Integração nativa com o editor

