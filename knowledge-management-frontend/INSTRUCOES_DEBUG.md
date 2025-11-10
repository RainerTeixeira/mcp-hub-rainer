# 🔍 Instruções para Debug do Erro 400

## ⚠️ Erro Atual
```
AxiosError: Request failed with status code 400
```

## 🛠️ Mudanças Aplicadas

### 1. Logs de Debug Adicionados
Agora temos logs detalhados em:
- `lib/axios.ts` - Logs de requisição e resposta
- `lib/auth.ts` - Logs do processo de login

### 2. Configuração Atualizada
- ✅ Removido `rewrites` do `next.config.mjs` (conflito com CORS)
- ✅ Usando requisições diretas via axios

## 📝 Como Debugar

### Passo 1: Reinicie o Frontend
```powershell
# Pare o servidor (Ctrl+C) e reinicie
cd C:\Desenvolvimento\mcp-hub-rainer\knowledge-management-frontend
npm run dev
```

### Passo 2: Abra o DevTools
1. Acesse: `http://localhost:2600/auth/login`
2. Pressione **F12** para abrir DevTools
3. Vá para a aba **Console**

### Passo 3: Tente Fazer Login
Use as credenciais:
- **Email:** `admin@rainersmcp.com`
- **Senha:** `admin123`

### Passo 4: Analise os Logs

Você verá algo como:

```javascript
🔐 Tentando login com: { email: 'admin@rainersmcp.com' }

📤 Requisição: {
  method: 'POST',
  url: '/auth/login',
  baseURL: 'http://localhost:2500/api',
  fullURL: 'http://localhost:2500/api/auth/login',
  data: { email: '...', password: '...' }
}

// Se sucesso:
✅ Resposta: {
  status: 200,
  statusText: 'OK',
  url: '/auth/login',
  data: { accessToken: '...', ... }
}

// Se erro:
❌ Erro na requisição: {
  status: 400,
  statusText: 'Bad Request',
  url: '/auth/login',
  data: { ... },
  message: '...'
}
```

### Passo 5: Verifique o Network Tab
1. Na aba **Network** do DevTools
2. Procure pela requisição `login`
3. Clique nela e veja:
   - **Headers** (verifique Content-Type)
   - **Payload** (dados enviados)
   - **Response** (resposta do servidor)

## 🔍 Possíveis Causas do Erro 400

### 1. Email Inválido
- ❌ Email deve estar em formato válido
- ✅ Exemplo: `admin@rainersmcp.com`

### 2. Senha Muito Curta
- ❌ Senha deve ter mínimo 6 caracteres
- ✅ Exemplo: `admin123` (8 caracteres)

### 3. Dados Malformados
- Verifique se o JSON está correto no Network tab
- Deve ser: `{"email":"...","password":"..."}`

### 4. Headers Incorretos
- Content-Type deve ser `application/json`
- Sem token de autorização na requisição de login

## 🐛 Troubleshooting

### Se o erro persistir:

1. **Limpe o localStorage:**
```javascript
// No console do navegador:
localStorage.clear();
location.reload();
```

2. **Teste a API diretamente:**
```powershell
$body = @{email='admin@rainersmcp.com'; password='admin123'} | ConvertTo-Json
Invoke-WebRequest -Uri 'http://localhost:2500/api/auth/login' -Method POST -Body $body -ContentType 'application/json' -UseBasicParsing
```

3. **Verifique se o backend está rodando:**
```powershell
curl http://localhost:2500/api/health
```

## 📊 O Que Esperar

### Sucesso (Status 200):
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": "24h",
  "user": {
    "id": "...",
    "email": "admin@rainersmcp.com",
    "name": "Admin",
    "role": "ADMIN"
  }
}
```

### Erro 400 (Bad Request):
```json
{
  "statusCode": 400,
  "timestamp": "2025-10-30T...",
  "path": "/api/auth/login",
  "error": {
    "message": "...",
    "error": "Bad Request",
    "statusCode": 400
  }
}
```

## 📞 Próximos Passos

Depois de fazer o teste e ver os logs:

1. Copie **TODA** a saída do console
2. Copie a resposta da aba **Network**
3. Compartilhe essas informações

Isso nos ajudará a identificar o problema exato!

