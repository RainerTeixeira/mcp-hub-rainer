# 🧪 Guia Rápido - Testar Endpoint de Análise de Frontend

## Pré-requisitos

1. **Servidor rodando**: O servidor NestJS deve estar em execução
2. **Banco de dados**: PostgreSQL deve estar rodando
3. **Playwright**: Chromium deve estar instalado

## Passo 1: Iniciar o Servidor

```powershell
# Em um terminal, inicie o servidor
npm run start:dev
```

Aguarde até ver a mensagem:
```
Application is running on: http://[::1]:5000
```

## Passo 2: Executar o Teste

### Opção A: Usando o Script PowerShell (Recomendado)

```powershell
# Teste com URL padrão (http://localhost:2600 - frontend padrão)
.\scripts\test-frontend-endpoint.ps1

# Teste com URL personalizada
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:3000"

# Teste sem screenshot (mais rápido)
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:2600" -CaptureScreenshot:$false
```

### Opção B: Usando cURL (PowerShell)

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

### Opção C: Usando Postman/Insomnia

**URL**: `POST http://localhost:5000/api/ai/analyze-frontend`

**Headers**:
```
Content-Type: application/json
```

**Body** (JSON):
```json
{
  "url": "http://localhost:2600",
  "waitForSelector": "body",
  "timeout": 30000,
  "captureScreenshot": true,
  "checkAccessibility": true,
  "checkPerformance": true
}
```

## Passo 3: Verificar Resultados

### Arquivos Gerados

1. **Screenshot**: `storage/temp/screenshot-*.png`
2. **Relatório JSON**: `storage/temp/frontend-analysis-*.json`
3. **Log de execução**: `memory/execution-logs/frontend-analysis-*.log`

### Verificar Arquivos

```powershell
# Ver último screenshot
Get-ChildItem -Path "storage\temp\screenshot-*.png" | Sort-Object LastWriteTime -Descending | Select-Object -First 1

# Ver último relatório
Get-ChildItem -Path "storage\temp\frontend-analysis-*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1

# Ver último log
Get-ChildItem -Path "memory\execution-logs\frontend-analysis-*.log" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

## Exemplo de Resposta

```json
{
  "consoleErrors": [],
  "accessibilityIssues": [
    {
      "id": "missing-alt-image-1",
      "description": "Imagem sem texto alternativo",
      "severity": "serious",
      "element": "img#logo"
    }
  ],
  "performance": {
    "loadTime": 1500,
    "domContentLoaded": 800,
    "firstContentfulPaint": 1200,
    "largestContentfulPaint": 1400
  },
  "brokenElements": [],
  "errorCount": 0,
  "warningCount": 1,
  "screenshotPath": "storage/temp/screenshot-localhost_2600-2025-01-08T10-00-00.png",
  "reportPath": "storage/temp/frontend-analysis-localhost_2600-2025-01-08T10-00-00.json",
  "url": "http://localhost:2600",
  "analyzedAt": "2025-01-08T10:00:00.000Z"
}
```

## Troubleshooting

### Erro: "Servidor não está rodando"
```powershell
# Inicie o servidor
npm run start:dev
```

### Erro: "Cannot connect to browser"
```powershell
# Instale o Chromium
npx playwright install chromium
```

### Erro: "Timeout waiting for page"
- Verifique se a URL está acessível
- Aumente o timeout no request (padrão: 30000ms)
- Verifique se o `waitForSelector` está correto

### Erro: "Playwright browser not found"
```powershell
npx playwright install chromium
```

## Testar com Diferentes URLs

```powershell
# Google
.\scripts\test-frontend-endpoint.ps1 -Url "https://www.google.com" -WaitForSelector "body"

# GitHub
.\scripts\test-frontend-endpoint.ps1 -Url "https://github.com" -WaitForSelector "body"

# Sua aplicação frontend local (porta 2600)
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:2600" -WaitForSelector "body"

# Outra aplicação (porta 3000)
.\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:3000" -WaitForSelector "#app"
```

## Verificar Logs do Servidor

Os logs do servidor mostrarão:
- Início da análise
- Screenshot salvo
- Relatório salvo
- Log de execução salvo
- Erros (se houver)

