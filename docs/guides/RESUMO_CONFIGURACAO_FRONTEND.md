# 📋 Resumo da Configuração - Frontend na Porta 2600

## ✅ Configurações Atualizadas

### Porta do Frontend
- **Porta padrão**: `2600`
- **URL**: `http://localhost:2600`
- **Configuração**: `knowledge-management-frontend/package.json` → `"dev": "next dev -p 2600"`

### Arquivos Atualizados

1. ✅ `scripts/test-frontend-endpoint.ps1` - URL padrão: `http://localhost:2600`
2. ✅ `TESTE_ENDPOINT_FRONTEND.md` - Documentação atualizada
3. ✅ `docs/guides/FRONTEND_ANALYSIS_TESTING.md` - Guia atualizado
4. ✅ `scripts/start-production-local.ps1` - Script de inicialização
5. ✅ `scripts/test-frontend-analysis.ps1` - Script de teste

### Configuração do Frontend

#### `knowledge-management-frontend/package.json`
```json
{
  "scripts": {
    "dev": "next dev -p 2600"
  }
}
```

#### `knowledge-management-frontend/env.local.example`
```env
# API Backend
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Auth
NEXT_PUBLIC_JWT_SECRET=your-jwt-secret-key-here
```

## 🚀 Como Usar

### 1. Iniciar o Frontend

```powershell
cd knowledge-management-frontend
npm run dev
```

O frontend estará disponível em: `http://localhost:2600`

### 2. Iniciar o Backend

```powershell
# Na raiz do projeto
npm run start:dev
```

O backend estará disponível em: `http://localhost:5000`

### 3. Testar a Análise de Frontend

```powershell
# Teste automático
.\scripts\test-frontend-endpoint.ps1

# Ou com URL personalizada
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:2600"
```

## 📊 Estrutura de Portas

| Serviço | Porta | URL |
|---------|-------|-----|
| Backend API | 5000 | `http://localhost:5000` |
| Frontend Next.js | 2600 | `http://localhost:2600` |
| PostgreSQL | 5432 | `localhost:5432` |
| Swagger Docs | 5000 | `http://localhost:5000/api/docs` |

## 🧪 Testes

### Teste Manual do Endpoint

```powershell
$body = @{
    url = "http://localhost:2600"
    waitForSelector = "body"
    captureScreenshot = $true
    checkAccessibility = $true
    checkPerformance = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/ai/analyze-frontend" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

### Via Postman/Insomnia

```
POST http://localhost:5000/api/ai/analyze-frontend
Content-Type: application/json

{
  "url": "http://localhost:2600",
  "waitForSelector": "body",
  "timeout": 30000,
  "captureScreenshot": true,
  "checkAccessibility": true,
  "checkPerformance": true
}
```

## 📝 Checklist

- [x] Frontend configurado para porta 2600
- [x] Scripts de teste atualizados
- [x] Documentação atualizada
- [x] Exemplos atualizados
- [ ] Frontend rodando na porta 2600 (teste manual)
- [ ] Backend rodando na porta 5000 (teste manual)
- [ ] Teste de análise funcionando (teste manual)

## 🔧 Troubleshooting

### Frontend não inicia na porta 2600

```powershell
# Verificar se a porta está em uso
netstat -ano | findstr :2600

# Matar processo se necessário
taskkill /PID <PID> /F
```

### Backend não consegue analisar o frontend

1. Verifique se o frontend está rodando: `http://localhost:2600`
2. Verifique se o backend está rodando: `http://localhost:5000/api/health`
3. Verifique os logs do servidor para erros
4. Verifique se o Playwright está instalado: `npx playwright --version`

## 📚 Documentação Relacionada

- [TESTE_ENDPOINT_FRONTEND.md](./TESTE_ENDPOINT_FRONTEND.md) - Guia completo de testes
- [docs/guides/FRONTEND_ANALYSIS_TESTING.md](./docs/guides/FRONTEND_ANALYSIS_TESTING.md) - Documentação técnica
- [knowledge-management-frontend/README.md](./knowledge-management-frontend/README.md) - Documentação do frontend

