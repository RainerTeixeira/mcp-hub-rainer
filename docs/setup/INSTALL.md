# 📦 Guia de Instalação - Rainer's MCP Hub

Guia completo para instalação e configuração do projeto.

## 🚀 Quick Start

### Opção 1: Docker Compose (Recomendado)

```bash
# 1. Clone o repositório
git clone <repository-url>
cd rainers-mcp-hub

# 2. Inicie os containers
docker-compose up -d

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Execute as migrations
docker-compose exec app npx prisma migrate dev

# 5. Popule o banco (opcional)
docker-compose exec app npm run prisma:seed

# 6. Acesse a aplicação
# http://localhost:3000/api
# http://localhost:3000/api/docs
```

### Opção 2: Desenvolvimento Local

```bash
# 1. Clone o repositório
git clone <repository-url>
cd rainers-mcp-hub

# 2. Instale as dependências
npm install

# 3. Inicie o PostgreSQL localmente ou use Docker apenas para o DB
docker-compose -f docker-compose.dev.yml up -d postgres

# 4. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas configurações

# 5. Execute as migrations
npm run prisma:migrate

# 6. Popule o banco (opcional)
npm run prisma:seed

# 7. Inicie a aplicação em modo desenvolvimento
npm run start:dev
```

## 🔧 Requisitos

### Obrigatórios
- **Node.js**: 18.x ou superior
- **npm**: 9.x ou superior
- **Docker**: 20.10+ (opcional, para usar Docker Compose)
- **Docker Compose**: 2.0+ (opcional, para usar Docker Compose)

### Recomendados
- **Git**: Para controle de versão
- **PostgreSQL**: 15+ (se não usar Docker)
- **VS Code**: Editor recomendado
- **Postman/Insomnia**: Para testar APIs

## 📝 Configuração Manual

### 1. Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public"

# JWT
JWT_SECRET="sua-chave-secreta-aqui"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# Application
NODE_ENV="development"
PORT=3000

# API
API_PREFIX="api"
```

### 2. Banco de Dados

**Com Docker:**
```bash
docker-compose up -d postgres
```

**Sem Docker:**
```bash
# Certifique-se de ter PostgreSQL instalado
psql -U postgres
CREATE DATABASE rainers_mcp_hub;
```

### 3. Migrations do Prisma

```bash
# Gerar Prisma Client
npm run prisma:generate

# Executar migrations
npm run prisma:migrate
```

### 4. Seed do Banco (Opcional)

```bash
npm run prisma:seed
```

Isso criará usuários de teste:
- **Admin**: admin@rainersmcp.com / admin123
- **User**: user@rainersmcp.com / user123

## 🧪 Testes

```bash
# Executar todos os testes
npm run test

# Executar com cobertura
npm run test:cov

# Executar testes E2E
npm run test:e2e

# Executar em modo watch
npm run test:watch
```

## 📊 Verificar Instalação

### 1. Health Check
```bash
curl http://localhost:3000/api/health
```

### 2. Documentação Swagger
Acesse: http://localhost:3000/api/docs

### 3. Login de Teste
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@rainersmcp.com","password":"admin123"}'
```

## 🐛 Troubleshooting

### Erro: "Prisma Client not generated"
```bash
npm run prisma:generate
```

### Erro: "Cannot connect to database"
Verifique se o PostgreSQL está rodando:
```bash
# Com Docker
docker-compose ps

# Local
sudo systemctl status postgresql
```

### Erro: "Port 3000 already in use"
Altere a porta no `.env`:
```env
PORT=3001
```

### Erro: "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Próximos Passos

1. Leia o [README.md](./README.md) para entender a arquitetura
2. Explore os [módulos](./src/modules/) para entender a estrutura
3. Acesse a [documentação Swagger](./http://localhost:3000/api/docs)
4. Execute os testes: `npm run test`
5. Configure o Husky: `npm run prepare`

## 📚 Documentação Adicional

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Fastify Documentation](https://www.fastify.io)
- [Swagger/OpenAPI](https://swagger.io/specification)

## 🤝 Suporte

Para problemas ou dúvidas:
1. Abra uma issue no GitHub
2. Consulte a documentação dos módulos em `src/modules/*/README.md`
3. Verifique os logs da aplicação

---

Desenvolvido com ❤️ por Rainer

