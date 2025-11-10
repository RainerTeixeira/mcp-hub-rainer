# Guia de Teste - Análise de Frontend com Playwright

## ✅ Status da Implementação

### Funcionalidades Implementadas
- ✅ Serviço de análise de frontend com Playwright
- ✅ Detecção de erros do console
- ✅ Verificação de acessibilidade
- ✅ Métricas de performance
- ✅ Detecção de elementos quebrados
- ✅ Captura de screenshots
- ✅ Salvar relatórios em `storage/temp/`
- ✅ Salvar logs em `memory/execution-logs/`
- ✅ Integração com banco de dados
- ✅ Endpoint REST API
- ✅ Integração com MCP

### Verificações Realizadas
- ✅ Compilação TypeScript sem erros
- ✅ Testes unitários passando
- ✅ Playwright instalado (v1.56.1)
- ✅ Estrutura de diretórios criada
- ✅ Build gerado com sucesso

## 🚀 Como Testar Localmente

### 1. Pré-requisitos

```powershell
# Verificar se o Playwright está instalado
npx playwright --version

# Instalar navegador Chromium se necessário
npx playwright install chromium
```

### 2. Iniciar o Servidor

```powershell
# Iniciar em modo desenvolvimento
npm run start:dev

# Ou iniciar em modo produção
npm run build
npm run start:prod
```

### 3. Testar o Endpoint

#### Via cURL (PowerShell)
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

#### Via Postman/Insomnia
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

### 4. Verificar Resultados

#### Relatórios JSON
```powershell
# Ver relatórios salvos
Get-ChildItem -Path "storage\temp\frontend-analysis-*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

#### Screenshots
```powershell
# Ver screenshots salvos
Get-ChildItem -Path "storage\temp\screenshot-*.png" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

#### Logs de Execução
```powershell
# Ver logs de execução
Get-ChildItem -Path "memory\execution-logs\frontend-analysis-*.log" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

### 5. Testar via MCP (Cursor IDE)

No Cursor IDE, use a ferramenta `analyze_frontend`:

```javascript
analyze_frontend({
  url: "http://localhost:2600",
  waitForSelector: "body",
  checkAccessibility: true,
  checkPerformance: true,
  captureScreenshot: true
})
```

## 📊 Estrutura de Resposta

```json
{
  "consoleErrors": [
    {
      "type": "error",
      "text": "Error message",
      "location": "http://localhost:2600",
      "timestamp": "2025-01-08T10:00:00.000Z"
    }
  ],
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
  "screenshot": "base64...",
  "screenshotPath": "storage/temp/screenshot-...png",
  "reportPath": "storage/temp/frontend-analysis-...json",
  "url": "http://localhost:2600",
  "analyzedAt": "2025-01-08T10:00:00.000Z"
}
```

## 🔧 Troubleshooting

### Erro: "Playwright browser not found"
```powershell
npx playwright install chromium
```

### Erro: "Cannot connect to browser"
- Verifique se não há firewall bloqueando
- Tente executar com `headless: false` para debug

### Erro: "Timeout waiting for page"
- Aumente o `timeout` no request
- Verifique se a URL está acessível
- Verifique se o `waitForSelector` está correto

### Erro: "Permission denied" ao salvar arquivos
- Verifique permissões de escrita em `storage/temp/` e `memory/execution-logs/`
- Execute como administrador se necessário

## 📝 Checklist de Produção

Antes de colocar em produção local:

- [x] Compilação sem erros
- [x] Testes passando
- [x] Playwright instalado
- [x] Diretórios criados
- [ ] Servidor iniciando corretamente
- [ ] Endpoint respondendo
- [ ] Screenshots sendo salvos
- [ ] Relatórios sendo gerados
- [ ] Logs sendo salvos
- [ ] Integração com banco de dados funcionando

## 🎯 Próximos Passos

1. **Teste Manual**: Execute o script `scripts/test-frontend-analysis.ps1`
2. **Inicie o Servidor**: `npm run start:dev`
3. **Teste o Endpoint**: Use Postman ou cURL
4. **Verifique os Resultados**: Veja os arquivos gerados em `storage/temp/` e `memory/execution-logs/`
5. **Monitore os Logs**: Verifique o console do servidor para erros

## 📚 Referências

- [Playwright Documentation](https://playwright.dev/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [API Documentation](http://localhost:5000/api/docs) (quando o servidor estiver rodando)

