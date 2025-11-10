# 🤖 Módulo de IA

Módulo responsável pela análise inteligente de código, refatoração e execução de comandos usando IA.

## Funcionalidades

- ✅ **Análise de código inteligente** - Análise contextual com foco em segurança, performance, arquitetura e boas práticas
- ✅ **Refatoração de código** - Refatoração automática seguindo boas práticas da stack NestJS/PostgreSQL
- ✅ **Execução de comandos** - Execução segura de comandos shell (npm, prisma, git, etc)
- ✅ **Contexto da stack** - Entende automaticamente sua stack (NestJS, PostgreSQL, Prisma ORM)
- ✅ **IA do Cursor IDE** - Usa a IA integrada do Cursor (sem custo adicional)
- ✅ **Métricas de complexidade** - Análise de métricas e sugestões de melhoria
- ✅ **Histórico de métricas** - Armazenamento de análises realizadas

## Estrutura

```
ai/
├── application/
│   ├── dto/                    # Data Transfer Objects
│   ├── ports/                  # Interfaces/Contracts
│   └── services/               # Services de aplicação
├── domain/
│   └── entities/               # Entidades de domínio
├── infrastructure/
│   ├── controllers/            # Controladores HTTP
│   ├── repositories/           # Repositórios Prisma
│   └── services/               # Services de infraestrutura
└── ai.module.ts
```

## Endpoints

### POST /api/ai/analyze

Analisar código com IA de forma inteligente, considerando o contexto da stack.

**Body:**

```json
{
  "code": "function hello() { return 'world'; }",
  "language": "typescript",
  "filePath": "src/modules/users/users.service.ts",
  "focus": "security"
}
```

**Parâmetros:**
- `code` (obrigatório): Código a ser analisado
- `language` (obrigatório): Linguagem de programação
- `filePath` (opcional): Caminho do arquivo para contexto adicional
- `focus` (opcional): Foco da análise: `security`, `performance`, `architecture`, `best-practices`, `all` (padrão: `all`)

**Resposta:**

```json
{
  "id": "analysis-id",
  "metrics": [...],
  "suggestions": [...],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/ai/refactor

Refatorar código seguindo boas práticas da stack.

**Body:**

```json
{
  "code": "function old() { return data.map(x => x.value); }",
  "goal": "melhorar performance e usar async/await",
  "filePath": "src/modules/users/users.service.ts",
  "language": "typescript"
}
```

**Parâmetros:**
- `code` (obrigatório): Código a ser refatorado
- `goal` (obrigatório): Objetivo da refatoração
- `filePath` (opcional): Caminho do arquivo
- `language` (opcional): Linguagem (inferida do filePath se não fornecido)

**Resposta:**

```json
{
  "refactoredCode": "async function new() { ... }"
}
```

### POST /api/ai/exec

Executar comandos shell de forma segura.

**Body:**

```json
{
  "command": "npm run test",
  "cwd": "./src",
  "timeout": 30000
}
```

**Parâmetros:**
- `command` (obrigatório): Comando a ser executado
- `cwd` (opcional): Diretório de trabalho (padrão: raiz do projeto)
- `timeout` (opcional): Timeout em milissegundos (padrão: 60000)

**Comandos permitidos:** npm, yarn, pnpm, node, npx, prisma, tsc, ts-node, jest, eslint, prettier, git, ls, cat, pwd, echo

**Resposta:**

```json
{
  "output": "Test results..."
}
```

### GET /api/ai/metrics

Obter métricas de análises de IA realizadas.

**Query Parameters:**
- `limit` (opcional): Número máximo de métricas a retornar (padrão: 10)

## Testes

```bash
npm run test src/modules/ai
```
