# 🚀 MCP Hub API

API RESTful para o MCP Hub, construída com Fastify, fornecendo endpoints para gerenciamento de conhecimento, projetos e autenticação de usuários.

## 📋 Requisitos

- Node.js 18 ou superior
- npm 9 ou superior

## 🛠️ Instalação

1. Clone o repositório:

   ```bash
   git clone <seu-repositorio>
   cd mcp-hub
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
   Edite o arquivo `.env` conforme necessário.

## 🚀 Executando a aplicação

### Modo desenvolvimento

```bash
npm run dev
```

### Modo produção

```bash
npm start
```

A API estará disponível em: `http://localhost:1000`

## 📚 Documentação da API

A documentação da API está disponível em:

- **Swagger UI**: http://localhost:1000/api-docs
- **Especificação OpenAPI**: http://localhost:1000/documentation/json

## 🔐 Autenticação

A API utiliza JWT para autenticação. Inclua o token nas requisições protegidas no cabeçalho `Authorization`:

```
Authorization: Bearer <seu-token>
```

## 🧪 Testes

```bash
npm test
```

## 🧹 Lint e Formatação

```bash
# Verificar estilo de código
npm run lint

# Corrigir problemas de estilo automaticamente
npm run lint:fix

# Formatar código
npm run format
```

## 📦 Estrutura do Projeto

```
src/
├── app.js                 # Configuração do Fastify
├── config/               # Configurações da aplicação
│   └── index.js          # Configurações gerais
├── controllers/          # Controladores da aplicação
│   ├── auth.controller.js
│   └── status.controller.js
├── middlewares/          # Middlewares
│   └── auth.middleware.js
├── routes/               # Definição das rotas
│   ├── auth.routes.js
│   └── status.routes.js
├── services/             # Lógica de negócios
├── utils/                # Utilitários
└── validations/          # Validações de entrada
```

## 📄 Licença

MIT
