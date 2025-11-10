# 🧪 Teste Passo a Passo - Docker Setup

## 📋 Checklist de Teste

### 1. Pré-requisitos

- [ ] Docker Desktop instalado e rodando
- [ ] Docker Compose instalado
- [ ] Arquivo `.env` configurado (copiado de `env.example`)
- [ ] Portas 5000, 2600, 5432 disponíveis

### 2. Verificar Arquivos

```powershell
# Verificar se os arquivos existem
Test-Path "docker-compose.yml"
Test-Path "Dockerfile"
Test-Path "knowledge-management-frontend/Dockerfile"
Test-Path ".env"
```

### 3. Validar Configuração Docker Compose

```powershell
# Validar sintaxe do docker-compose.yml
docker-compose config
```

**Resultado esperado**: Deve mostrar a configuração sem erros

### 4. Construir Imagens

```powershell
# Construir todas as imagens
docker-compose --profile dev --profile mcp build

# Ou usar o script
.\scripts\docker-start-all.ps1
```

**Resultado esperado**: 
- Todas as imagens construídas com sucesso
- Sem erros de build

### 5. Iniciar Serviços

```powershell
# Iniciar serviços
docker-compose --profile dev --profile mcp up -d

# Verificar status
docker-compose ps
```

**Resultado esperado**:
```
NAME                          STATUS
rainers-mcp-hub-postgres      Up (healthy)
rainers-mcp-hub-backend       Up (healthy)
rainers-mcp-hub-frontend      Up (healthy)
rainers-code-intelligence-mcp Up
rainers-git-manager-mcp       Up
rainers-filesystem-manager-mcp Up
rainers-database-viewer-mcp   Up
```

### 6. Testar Backend

```powershell
# Health check
curl http://localhost:5000/api/health

# Ou no PowerShell
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method GET
```

**Resultado esperado**:
```json
{
  "status": "ok",
  "timestamp": "2025-01-08T..."
}
```

### 7. Testar Frontend

```powershell
# Testar frontend
curl http://localhost:2600

# Ou no PowerShell
Invoke-WebRequest -Uri "http://localhost:2600" -Method GET
```

**Resultado esperado**: 
- Status code 200
- Página HTML do Next.js

### 8. Testar Análise de Frontend

```powershell
# Usar script de teste
.\scripts\test-frontend-endpoint.ps1

# Ou manualmente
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

**Resultado esperado**:
```json
{
  "consoleErrors": [],
  "accessibilityIssues": [],
  "performance": {
    "loadTime": 1234,
    "domContentLoaded": 567
  },
  "brokenElements": [],
  "errorCount": 0,
  "warningCount": 0,
  "url": "http://localhost:2600",
  "analyzedAt": "2025-01-08T..."
}
```

### 9. Verificar Logs

```powershell
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

**Resultado esperado**:
- Sem erros críticos
- Serviços iniciados com sucesso
- Conexões estabelecidas

### 10. Testar MCPs

Os MCPs devem estar configurados no Cursor IDE. Para testar:

1. Abrir Cursor IDE
2. Configurar MCPs no settings
3. Usar as ferramentas disponíveis:
   - `analyze_code`
   - `analyze_frontend`
   - `refactor_code`
   - `exec_command`
   - etc.

## 🔍 Troubleshooting

### Problema: Build falha

**Solução**:
```powershell
# Ver logs detalhados do build
docker-compose build --progress=plain

# Limpar cache e reconstruir
docker-compose build --no-cache
```

### Problema: Serviço não inicia

**Solução**:
```powershell
# Ver logs do serviço
docker-compose logs [nome-do-serviço]

# Verificar dependências
docker-compose ps

# Reiniciar serviço
docker-compose restart [nome-do-serviço]
```

### Problema: Porta já em uso

**Solução**:
```powershell
# Verificar qual processo está usando a porta
netstat -ano | findstr :5000
netstat -ano | findstr :2600
netstat -ano | findstr :5432

# Parar processo ou mudar porta no docker-compose.yml
```

### Problema: Frontend não conecta ao backend

**Solução**:
1. Verificar CORS no backend
2. Verificar `NEXT_PUBLIC_API_URL` no frontend
3. Verificar se backend está rodando: `http://localhost:5000/api/health`
4. Verificar logs: `docker-compose logs frontend`

### Problema: Playwright não funciona

**Solução**:
```powershell
# Verificar se Chromium está instalado no container
docker-compose exec backend which chromium-browser

# Verificar variáveis de ambiente
docker-compose exec backend env | Select-String PLAYWRIGHT

# Ver logs
docker-compose logs backend | Select-String -Pattern "playwright|chromium"
```

## ✅ Checklist Final

- [ ] Docker Desktop rodando
- [ ] Arquivo `.env` configurado
- [ ] Imagens construídas com sucesso
- [ ] Todos os serviços iniciados
- [ ] Backend respondendo (porta 5000)
- [ ] Frontend respondendo (porta 2600)
- [ ] Análise de frontend funcionando
- [ ] MCPs configurados no Cursor IDE
- [ ] Logs sem erros críticos

## 📚 Próximos Passos

Após todos os testes passarem:

1. **Usar o sistema**: Acesse http://localhost:2600
2. **Testar análise**: Use o endpoint `/api/ai/analyze-frontend`
3. **Configurar MCPs**: Configure no Cursor IDE
4. **Monitorar logs**: Use `docker-compose logs -f`

## 🎉 Sucesso!

Se todos os testes passarem, o ecossistema está funcionando corretamente e pronto para uso!

