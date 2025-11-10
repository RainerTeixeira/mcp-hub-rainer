# Guia de Uso de Variáveis de Ambiente

Este documento descreve como as variáveis de ambiente são usadas em todo o código do projeto.

## 📋 Princípios

1. **Sempre use ConfigService**: Todas as variáveis de ambiente devem ser acessadas via `ConfigService` do NestJS
2. **Não use `process.env` diretamente**: Evite usar `process.env` em serviços, controllers e módulos
3. **Valores padrão**: Sempre forneça valores padrão quando apropriado
4. **Tipagem**: Use tipos TypeScript para garantir type-safety

## 🔧 Como Usar

### Em Serviços e Controllers

```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MyService {
  constructor(private readonly configService: ConfigService) {}

  someMethod() {
    // Com valor padrão
    const port = this.configService.get<number>('PORT', 5000);
    
    // Sem valor padrão (pode ser undefined)
    const apiKey = this.configService.get<string>('API_KEY');
    
    // Com validação
    const dbUrl = this.configService.get<string>('DATABASE_URL');
    if (!dbUrl) {
      throw new Error('DATABASE_URL is required');
    }
  }
}
```

### Em Módulos

```typescript
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') || '24h' },
      }),
    }),
  ],
})
export class AuthModule {}
```

### Em Main.ts

```typescript
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  const port = configService.get<number>('PORT', 5000);
  await app.listen(port);
}
```

## 📁 Arquivos Atualizados

### ✅ Usando ConfigService

- `src/main.ts` - Configuração da aplicação
- `src/common/prisma/prisma.service.ts` - Conexão com banco de dados
- `src/common/middlewares/security.middleware.ts` - Headers de segurança
- `src/common/interceptors/performance.interceptor.ts` - Monitoramento de performance
- `src/modules/auth/auth.module.ts` - Configuração JWT
- `src/modules/ai/application/services/ai-analysis.service.ts` - Serviço de IA
- `src/modules/ai/application/utils/stack-context.util.ts` - Contexto da stack

### ⚠️ Exceções (Permitido)

- `src/common/paths.ts` - Função utilitária que pode não ter acesso ao ConfigService
  - Usa `process.env.MCP_ROOT` como fallback
  - É uma função pura sem injeção de dependência

## 🔍 Variáveis de Ambiente por Categoria

### Configuração do Ambiente
- `NODE_ENV` - Ambiente (development/production)
- `PORT` - Porta da aplicação
- `HOST` - Host da aplicação
- `LOG_LEVEL` - Nível de log

### API
- `API_PREFIX` - Prefixo da API
- `NEXT_PUBLIC_API_URL` - URL da API

### Banco de Dados
- `DATABASE_URL` - URL de conexão do PostgreSQL
- `POSTGRES_DB` - Nome do banco
- `POSTGRES_USER` - Usuário do banco
- `POSTGRES_PASSWORD` - Senha do banco
- `POSTGRES_PORT` - Porta do banco
- `POSTGRES_HOST` - Host do banco
- `POSTGRES_DOCKER_HOST` - Host do banco no Docker

### Autenticação
- `JWT_SECRET` - Chave secreta JWT
- `JWT_EXPIRES_IN` - Tempo de expiração do token
- `JWT_REFRESH_EXPIRES_IN` - Tempo de expiração do refresh token

### CORS
- `CORS_ORIGIN` - Origens permitidas
- `CORS_CREDENTIALS` - Permitir credenciais

### Swagger
- `SWAGGER_TITLE` - Título da documentação
- `SWAGGER_DESCRIPTION` - Descrição da API
- `SWAGGER_VERSION` - Versão da API

### OpenAI (Opcional)
- `OPENAI_API_KEY` - Chave da API OpenAI (opcional)

### MCPs
- `PROJECT_ROOT` - Diretório raiz do projeto
- `MCP_NODE_ENV` - Ambiente dos MCPs
- `MCP_LOG_LEVEL` - Nível de log dos MCPs

### Testes
- `TEST_PORT` - Porta para testes
- `TEST_JWT_SECRET` - Secret JWT para testes

## 🚫 O Que NÃO Fazer

❌ **NÃO use `process.env` diretamente em serviços:**
```typescript
// ERRADO
const port = process.env.PORT;

// CORRETO
const port = this.configService.get<number>('PORT', 5000);
```

❌ **NÃO faça asserções sem verificação:**
```typescript
// ERRADO
const secret = process.env.JWT_SECRET!;

// CORRETO
const secret = this.configService.get<string>('JWT_SECRET');
if (!secret) {
  throw new Error('JWT_SECRET is required');
}
```

## ✅ Boas Práticas

1. **Sempre injete ConfigService** quando necessário
2. **Use valores padrão** quando faz sentido
3. **Valide variáveis obrigatórias** antes de usar
4. **Documente variáveis** no `env.example`
5. **Use tipos TypeScript** para type-safety

## 📝 Exemplo Completo

```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DatabaseService {
  private readonly databaseUrl: string;
  private readonly port: number;

  constructor(private readonly configService: ConfigService) {
    // Variável obrigatória
    this.databaseUrl = this.configService.get<string>('DATABASE_URL');
    if (!this.databaseUrl) {
      throw new Error('DATABASE_URL is required');
    }

    // Variável com valor padrão
    this.port = this.configService.get<number>('PORT', 5000);
  }

  async connect() {
    // Usar this.databaseUrl e this.port
  }
}
```

## 🔄 Migração de `process.env` para `ConfigService`

Se você encontrar código usando `process.env` diretamente:

1. Injete `ConfigService` no construtor
2. Substitua `process.env.KEY` por `this.configService.get<string>('KEY')`
3. Adicione valores padrão quando apropriado
4. Valide variáveis obrigatórias
5. Teste as mudanças

## 📚 Referências

- [NestJS ConfigModule](https://docs.nestjs.com/techniques/configuration)
- [env.example](../env.example) - Template de variáveis de ambiente
- [Docker Compose Guide](./DOCKER_COMPOSE_GUIDE.md) - Como configurar no Docker

