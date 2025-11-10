# Frontend/Backend Integration Guide

## Overview

Este guia documenta a integração entre o frontend NextJS e o backend NestJS do projeto MCP Hub.

## Setup da Integração

### Backend (NestJS)

O backend está configurado para:
- Rodar na porta 2500
- Expor APIs REST em `/api/*`
- Utilizar autenticação JWT
- Permitir CORS para o frontend

### Frontend (NextJS)

O frontend está configurado para:
- Rodar na porta 3000
- Comunicar com o backend via Axios
- Gerenciar tokens JWT
- Implementar refresh automático de tokens

## Estrutura da Integração

```
frontend/
  ├── lib/
  │   └── api/
  │       ├── base.ts       # Configuração base do Axios
  │       ├── auth.ts       # Serviços de autenticação
  │       ├── ai.ts         # Serviços de IA
  │       ├── workflows.ts  # Serviços de workflows
  │       ├── search.ts     # Serviços de busca
  │       └── index.ts      # Exportações
  └── .env
      └── NEXT_PUBLIC_API_URL=http://localhost:2500/api

backend/
  └── src/
      ├── main.ts          # Configuração CORS
      └── modules/
          ├── auth/        # Autenticação
          ├── ai/          # IA
          ├── workflows/   # Workflows
          └── search/      # Busca
```

## Autenticação

### Fluxo de Login

1. Frontend faz login com email/senha
2. Backend retorna access_token e refresh_token
3. Frontend armazena tokens no localStorage
4. Axios adiciona token automaticamente nos headers

### Refresh Token

O frontend implementa refresh automático quando:
1. Uma requisição retorna 401
2. O refresh_token é válido
3. O refresh é bem-sucedido

### Interceptors (Axios)

```typescript
// knowledge-management-frontend/lib/api/base.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@RainerMCP:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('@RainerMCP:refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
            { refreshToken }
          );
          localStorage.setItem('@RainerMCP:token', data.accessToken);
          localStorage.setItem('@RainerMCP:refreshToken', data.refreshToken);
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return api.request(error.config);
        } catch {
          // Redirecionar para login
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);
```

## Estado da Integração

### Implementado ✅

- [x] Configuração base do Axios
- [x] Interceptors para token
- [x] Serviços de autenticação
- [x] Serviços de IA
- [x] Serviços de workflows
- [x] Serviços de busca
- [x] Tipos TypeScript compartilhados
- [x] Refresh token automático

### Pendente 🚧

- [ ] Tratamento de erros global
- [ ] Loading states
- [ ] Retry de requisições
- [ ] Cache de dados
- [ ] Testes de integração

## Exemplos de Uso

### Login

```typescript
import { authService } from '@/lib/api';

try {
  const { accessToken, refreshToken, user } = await authService.login({
    email: 'user@example.com',
    password: 'password'
  });
  
  // Store tokens
  localStorage.setItem('@RainerMCP:token', accessToken);
  localStorage.setItem('@RainerMCP:refreshToken', refreshToken);
} catch (error) {
  console.error('Login failed:', error);
}
```

### Análise de Código

```typescript
import { aiService } from '@/lib/api';

try {
  const analysis = await aiService.analyzeCode({
    code: 'console.log("Hello")',
    language: 'javascript'
  });
  
  console.log('Analysis:', analysis.metrics);
  console.log('Suggestions:', analysis.suggestions);
} catch (error) {
  console.error('Analysis failed:', error);
}
```

### Workflows

```typescript
import { workflowService } from '@/lib/api';

try {
  const workflows = await workflowService.list({
    limit: 10,
    offset: 0,
    status: 'PENDING'
  });
  
  console.log('Workflows:', workflows.items);
  console.log('Total:', workflows.total);
} catch (error) {
  console.error('Failed to list workflows:', error);
}
```

## Ambiente de Desenvolvimento

### Variáveis de Ambiente

Frontend (.env.local):
```
NEXT_PUBLIC_API_URL=http://localhost:2500/api
```

Backend (.env):
```
PORT=2500
API_PREFIX=api
FRONTEND_URL=http://localhost:3000
DATABASE_URL=postgresql://user:pass@localhost:5432/db
```

### Scripts de Desenvolvimento

Para rodar o projeto completo:

```bash
# Terminal 1 - Backend
npm run start:dev

# Terminal 2 - Frontend
npm run dev
```

## Troubleshooting

### CORS Issues

Se encontrar erros de CORS:

1. Verifique se o backend está configurado corretamente:
```typescript
// main.ts
app.enableCors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
});
```

2. Verifique se o frontend está usando a URL correta:
```typescript
// lib/api/base.ts
baseURL: process.env.NEXT_PUBLIC_API_URL
```

### Token Issues

Se encontrar erros de autenticação:

1. Verifique se os tokens estão sendo armazenados:
```typescript
localStorage.getItem('@RainerMCP:token')
localStorage.getItem('@RainerMCP:refreshToken')
```

2. Verifique se o interceptor está funcionando:
```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@RainerMCP:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```