# 🚀 MCP no Chat - Guia Completo

## O que é MCP?

O **Model Context Protocol (MCP)** é um protocolo que permite que assistentes de IA como o Claude acessem ferramentas e serviços externos diretamente no chat. Com MCP, você pode:

- 🗄️ **Acessar bancos de dados** diretamente no chat
- 🔍 **Buscar informações na web** em tempo real
- 🎭 **Automatizar navegadores** para tarefas web
- 📊 **Visualizar dados** e gerar relatórios
- 🔧 **Executar scripts** e comandos

## 🎯 Módulos Disponíveis

### 1. Database Viewer MCP
- **Porta**: 3001
- **Funcionalidades**:
  - Visualização de esquemas de banco
  - Execução de queries SQL
  - Exploração de dados
  - Exportação de resultados
- **Comando no chat**: `@database`

### 2. Web Search MCP
- **Porta**: 3002
- **Provedores**: DuckDuckGo, SearX, Brave
- **Funcionalidades**:
  - Busca web em tempo real
  - Extração de conteúdo
  - Sumarização de resultados
  - Cache inteligente
- **Comando no chat**: `@search`

### 3. Playwright MCP
- **Porta**: 2500
- **Funcionalidades**:
  - Automação de navegador
  - Captura de screenshots
  - Interação com páginas web
  - Preenchimento de formulários
- **Comando no chat**: `@browser`

## ⚡ Configuração Rápida

### 1. Configurar Claude Desktop
```bash
# Executar script de configuração automática
npm run mcp:setup
```

### 2. Iniciar Serviços MCP
```bash
# Iniciar todos os serviços
npm run mcp:start

# Ou iniciar em background
npm run mcp:start:bg
```

### 3. Verificar Status
```bash
# Verificar se os serviços estão rodando
npm run mcp:status
```

## 🎮 Como Usar no Chat

### Comandos Básicos

#### Database Viewer
```
@database: Mostre todas as tabelas do banco
@database: Execute a query: SELECT * FROM users LIMIT 10
@database: Qual é o esquema da tabela products?
@database: Exporte os dados da tabela orders para CSV
```

#### Web Search
```
@search: Busque informações sobre NestJS 11
@search: Encontre tutoriais sobre TypeScript
@search: Qual é a documentação oficial do Prisma?
@search: Busque notícias sobre desenvolvimento web
```

#### Playwright (Browser)
```
@browser: Navegue até o GitHub e tire um print
@browser: Acesse o site do Stack Overflow e busque por "NestJS"
@browser: Preencha o formulário de contato no site da empresa
@browser: Monitore preços de produtos em um e-commerce
```

### Comandos Avançados

#### Combinação de Módulos
```
@database + @search: Busque informações sobre as tecnologias usadas no banco de dados
@browser + @database: Navegue até o painel admin e exporte os dados para o banco
@search + @browser: Encontre um tutorial online e execute os passos automaticamente
```

#### Análise de Dados
```
@database: Analise os dados de vendas do último mês
@search: Busque benchmarks da indústria para comparar
@browser: Gere um relatório visual no Google Sheets
```

## 🔧 Configuração Manual

### Arquivo de Configuração do Claude Desktop
Localização: `%APPDATA%\Claude\claude_desktop_config.json`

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
    }
  }
}
```

### Variáveis de Ambiente
```bash
# Configuração do banco de dados
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=mcp_hub_test

# Configuração do Redis (opcional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Configuração de logs
LOG_LEVEL=info
LOG_FILE=./logs/mcp.log
```

## 🐛 Solução de Problemas

### Problemas Comuns

#### 1. Serviço não inicia
```bash
# Verificar se as portas estão livres
netstat -an | findstr :3001
netstat -an | findstr :3002
netstat -an | findstr :2500

# Verificar logs
type C:\Desenvolvimento\MCPs\memory\execution-logs\mcp.log
```

#### 2. Erro de conexão com banco
```bash
# Verificar se o PostgreSQL está rodando
pg_ctl status

# Testar conexão
psql -h localhost -U postgres -d mcp_hub_test
```

#### 3. Playwright não funciona
```bash
# Instalar dependências do Playwright
npx playwright install

# Verificar se o Chrome está disponível
npx playwright --version
```

### Comandos de Diagnóstico

```bash
# Verificar status de todos os serviços
npm run mcp:status

# Verificar logs em tempo real
Get-Content C:\Desenvolvimento\MCPs\memory\execution-logs\mcp.log -Wait

# Testar conectividade
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:2500/health
```

## 📚 Exemplos Práticos

### Exemplo 1: Análise de Dados
```
@database: Mostre as vendas dos últimos 30 dias
@search: Busque benchmarks de vendas online para o setor
@browser: Crie um gráfico no Google Sheets com os dados
```

### Exemplo 2: Monitoramento de Concorrência
```
@browser: Acesse o site da concorrência
@search: Busque notícias sobre a empresa
@database: Registre as informações coletadas
```

### Exemplo 3: Automação de Tarefas
```
@browser: Faça login no sistema de gestão
@database: Busque pedidos pendentes
@browser: Processe os pedidos automaticamente
@database: Atualize o status no banco
```

## 🚀 Próximos Passos

1. **Explore os módulos**: Teste cada comando para entender as funcionalidades
2. **Crie workflows**: Combine diferentes módulos para tarefas complexas
3. **Personalize**: Ajuste as configurações conforme suas necessidades
4. **Monitore**: Use os logs para otimizar o desempenho

## 📞 Suporte

- **Documentação**: `docs/guides/mcp-chat-setup.md`
- **Logs**: `memory/execution-logs/`
- **Configurações**: `configs/`
- **Scripts**: `scripts/`

---

**🎉 Agora você está pronto para usar MCP no chat! Experimente os comandos e explore as possibilidades!**
