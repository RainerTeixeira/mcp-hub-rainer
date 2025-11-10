# Script para testar o ecossistema completo no Docker

Write-Host "🧪 Testando Ecossistema Completo no Docker" -ForegroundColor Cyan
Write-Host ""

# Verificar se os serviços estão rodando
Write-Host "1. Verificando serviços..." -ForegroundColor Yellow
$services = @("rainers-mcp-hub-postgres", "rainers-mcp-hub-backend", "rainers-mcp-hub-frontend")
foreach ($service in $services) {
    $status = docker ps --filter "name=$service" --format "{{.Status}}" 2>&1
    if ($status -match "Up") {
        Write-Host "   ✓ $service está rodando" -ForegroundColor Green
    } else {
        Write-Host "   ✗ $service não está rodando" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "2. Testando Backend API..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method GET -TimeoutSec 10 -ErrorAction Stop
    Write-Host "   ✓ Backend API respondendo" -ForegroundColor Green
    Write-Host "   Status: $($healthResponse.status)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Backend API não está respondendo" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "3. Testando Frontend..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:2600" -Method GET -TimeoutSec 10 -ErrorAction Stop
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "   ✓ Frontend respondendo" -ForegroundColor Green
    }
} catch {
    Write-Host "   ⚠ Frontend pode não estar totalmente pronto ainda" -ForegroundColor Yellow
    Write-Host "   Aguarde alguns segundos e tente novamente" -ForegroundColor Gray
}

Write-Host ""
Write-Host "4. Testando análise de frontend..." -ForegroundColor Yellow
try {
    $body = @{
        url = "http://frontend:2600"
        waitForSelector = "body"
        captureScreenshot = $false
        checkAccessibility = $true
        checkPerformance = $true
        timeout = 30000
    } | ConvertTo-Json

    $analysisResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/ai/analyze-frontend" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body `
        -TimeoutSec 60 `
        -ErrorAction Stop

    Write-Host "   ✓ Análise de frontend funcionando" -ForegroundColor Green
    Write-Host "   Erros encontrados: $($analysisResponse.errorCount)" -ForegroundColor Gray
    Write-Host "   Avisos encontrados: $($analysisResponse.warningCount)" -ForegroundColor Gray
    Write-Host "   Problemas de acessibilidade: $($analysisResponse.accessibilityIssues.Count)" -ForegroundColor Gray
} catch {
    Write-Host "   ⚠ Análise de frontend falhou (pode ser normal se o frontend não estiver totalmente pronto)" -ForegroundColor Yellow
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ Testes concluídos!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 URLs disponíveis:" -ForegroundColor Cyan
Write-Host "   - Backend API: http://localhost:5000/api" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:2600" -ForegroundColor White
Write-Host "   - Swagger Docs: http://localhost:5000/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "📊 Ver logs:" -ForegroundColor Cyan
Write-Host "   docker-compose logs -f" -ForegroundColor White
Write-Host ""

