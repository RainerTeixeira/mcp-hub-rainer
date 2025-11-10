# 🔧 Guia de Troubleshooting

## Problemas Comuns e Soluções

---

## 🌐 Problemas de Conexão

### Erro: "Network Error" ou "Cannot connect to API"

**Sintomas:**
- Requisições falham imediatamente
- Mensagem "Network Error" no console
- Frontend não consegue se conectar ao backend

**Possíveis Causas:**
1. Backend não está rodando
2. Porta incorreta configurada
3. Firewall bloqueando conexão
4. CORS mal configurado

**Soluções:**

1. **Verificar se o backend está rodando:**
```bash
# Backend deve estar na porta 2500
curl http://localhost:2500/api/health
```

2. **Verificar variáveis de ambiente:**
```bash
# Frontend .env.local
NEXT_PUBLIC_API_URL=http://localhost:2500/api

# Backend .env
PORT=2500
CORS_ORIGIN=http://localhost:2600
```

3. **Verificar logs do backend:**
```bash
npm run start:dev
# Verificar se há erros de inicialização
```

4. **Testar CORS:**
```bash
# No browser console
fetch('http://localhost:2500/api/health')
  .then(r => r.json())
  .then(console.log)
```

---

## 🔐 Problemas de Autenticação

### Erro: "401 Unauthorized" constante

**Sintomas:**
- Todas as requisições autenticadas retornam 401
- Usuário é redirecionado para login repetidamente

**Possíveis Causas:**
1. Token expirado e refresh falhando
2. JWT_SECRET incorreto
3. Token não sendo enviado corretamente

**Soluções:**

1. **Verificar tokens no localStorage:**
```javascript
// No browser console
console.log('Access Token:', localStorage.getItem('access_token'));
console.log('Refresh Token:', localStorage.getItem('refresh_token'));
```

2. **Limpar tokens e fazer login novamente:**
```javascript
localStorage.clear();
// Fazer login novamente
```

3. **Verificar JWT_SECRET no backend:**
```env
# Backend .env
JWT_SECRET=sua-chave-secreta-aqui-min-32-chars
JWT_REFRESH_SECRET=sua-chave-secreta-refresh-aqui-min-32-chars
```

4. **Verificar se o token está sendo enviado:**
- Abra Network tab no DevTools
- Verifique se o header `Authorization: Bearer ...` está presente

---

### Erro: "Refresh token failed"

**Sintomas:**
- Login funciona inicialmente
- Após alguns minutos, todas as requisições falham
- Refresh token não renova o access token

**Possíveis Causas:**
1. Refresh token expirado no banco
2. Tabela refresh_token não existe
3. Refresh token inválido

**Soluções:**

1. **Verificar migrações do Prisma:**
```bash
npx prisma migrate status
npx prisma migrate dev
```

2. **Verificar schema do Prisma:**
```prisma
model RefreshToken {
  id        String   @id @default(uuid())
  token     String   @unique
  userId    String
  expiresAt DateTime
  // ...
}
```

3. **Limpar tokens antigos no banco:**
```sql
DELETE FROM "RefreshToken" WHERE "expiresAt" < NOW();
```

---

## 🐛 Problemas de Validação

### Erro: "Validation failed" no frontend

**Sintomas:**
- Formulários não submetem
- Mensagens de erro do Zod aparecendo

**Soluções:**

1. **Verificar schema Zod:**
```typescript
import { loginSchema } from '@/lib/validations';

// Testar validação
const result = loginSchema.safeParse({
  email: 'invalid',
  password: '123'
});

console.log(result.error);
```

2. **Verificar mensagens de erro:**
```typescript
// Verificar se os schemas estão corretos
import { z } from 'zod';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha muito curta')
});
```

---

### Erro: "Validation failed" no backend

**Sintomas:**
- Requisições retornam 400 Bad Request
- Mensagens de erro do class-validator

**Soluções:**

1. **Verificar DTO no backend:**
```typescript
// DTO deve ter decorators corretos
export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
```

2. **Verificar se ValidationPipe está ativado:**
```typescript
// main.ts deve ter
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  })
);
```

3. **Verificar payload sendo enviado:**
```javascript
// No Network tab, verificar o Request Payload
```

---

## ⚡ Problemas de Performance

### Requisições muito lentas

**Sintomas:**
- Tempo de resposta > 1 segundo
- UI travando durante requisições

**Soluções:**

1. **Verificar headers de performance:**
```bash
curl -I http://localhost:2500/api/workflows
# Verificar X-Response-Time header
```

2. **Verificar queries do banco:**
```bash
# Ativar logging do Prisma
# Em .env
DATABASE_URL="postgresql://...?log=query"
```

3. **Verificar índices no banco:**
```sql
-- Ver índices existentes
SELECT * FROM pg_indexes WHERE tablename = 'workflows';
```

4. **Otimizar queries:**
```typescript
// Usar select específico
await prisma.workflow.findMany({
  select: {
    id: true,
    name: true,
    // apenas campos necessários
  }
});
```

---

## 🗄️ Problemas de Banco de Dados

### Erro: "Cannot connect to database"

**Sintomas:**
- Aplicação não inicia
- Erros de conexão com PostgreSQL

**Soluções:**

1. **Verificar se PostgreSQL está rodando:**
```bash
docker-compose ps
# ou
psql -U postgres -h localhost
```

2. **Verificar DATABASE_URL:**
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub_dev
```

3. **Testar conexão:**
```bash
npx prisma db push
```

4. **Verificar migrações:**
```bash
npx prisma migrate status
npx prisma migrate dev
```

---

### Erro: "Table does not exist"

**Sintomas:**
- Erros SQL sobre tabelas não encontradas
- Migrações não aplicadas

**Soluções:**

1. **Aplicar migrações:**
```bash
npx prisma migrate dev
npx prisma generate
```

2. **Verificar schema do Prisma:**
```bash
npx prisma format
npx prisma validate
```

3. **Resetar banco (CUIDADO - apaga dados):**
```bash
npx prisma migrate reset
```

---

## 📦 Problemas de Build

### Erro ao fazer build do frontend

**Sintomas:**
- `npm run build` falha
- Erros de TypeScript

**Soluções:**

1. **Verificar tipos:**
```bash
cd knowledge-management-frontend
npm run type-check
```

2. **Verificar imports:**
```typescript
// Verificar se paths estão corretos no tsconfig.json
{
  "paths": {
    "@/*": ["./*"]
  }
}
```

3. **Limpar cache:**
```bash
rm -rf .next
rm -rf node_modules
npm install
npm run build
```

---

### Erro ao fazer build do backend

**Sintomas:**
- `npm run build` falha
- Erros de compilação TypeScript

**Soluções:**

1. **Verificar tipos:**
```bash
npm run lint
```

2. **Limpar dist:**
```bash
rm -rf dist
npm run build
```

---

## 🔄 Problemas de Estado

### Estado não atualiza no frontend

**Sintomas:**
- Dados não aparecem após criação/atualização
- Cache desatualizado

**Soluções:**

1. **Invalidar cache do React Query:**
```typescript
import { useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();
queryClient.invalidateQueries(['workflows']);
```

2. **Verificar staleTime:**
```typescript
// Providers/index.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minuto
    },
  },
});
```

---

## 📊 Debugging Tools

### Habilitar logs detalhados

**Backend:**
```typescript
// main.ts - já está habilitado
// Logs estruturados via LoggingInterceptor
```

**Frontend:**
```typescript
// No código
console.log('Debug:', data);

// Ou usar React Query DevTools (já configurado)
// Aparece no canto inferior da tela
```

---

### Verificar requisições

1. **Chrome DevTools:**
   - Network tab
   - Ver todas as requisições
   - Verificar headers, payload, resposta

2. **React Query DevTools:**
   - Abrir DevTools do React Query
   - Ver estado das queries
   - Ver cache

3. **Backend Swagger:**
   - Acessar http://localhost:2500/api/docs
   - Testar endpoints diretamente

---

## 🆘 Contato e Suporte

Se nenhuma das soluções acima resolver seu problema:

1. **Verificar logs completos:**
```bash
# Backend
npm run start:dev > backend.log 2>&1

# Frontend
npm run dev > frontend.log 2>&1
```

2. **Coletar informações:**
   - Versão do Node.js
   - Versão do npm
   - Sistema operacional
   - Logs de erro completos

3. **Documentar o problema:**
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots/logs

---

**Última atualização:** 2025

