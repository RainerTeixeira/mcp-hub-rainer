# Script para testar o endpoint de análise de frontend
# Uso: .\scripts\test-frontend-endpoint.ps1 -Url "http://localhost:2600"

param(
    [string]$Url = "http://localhost:2600",
    [string]$ApiUrl = "http://localhost:5000",
    [switch]$CaptureScreenshot = $true,
    [switch]$CheckAccessibility = $true,
    [switch]$CheckPerformance = $true,
    [string]$WaitForSelector = "body"
)

Write-Host "🧪 Testando Endpoint de Análise de Frontend" -ForegroundColor Cyan
Write-Host ""

# Verificar se o servidor está rodando
Write-Host "1. Verificando servidor..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-RestMethod -Uri "$ApiUrl/api/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ Servidor rodando em $ApiUrl" -ForegroundColor Green
    Write-Host "   Status: $($healthCheck.status)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Servidor não está rodando em $ApiUrl" -ForegroundColor Red
    Write-Host "   💡 Execute: npm run start:dev" -ForegroundColor Yellow
    exit 1
}

# Preparar body da requisição
Write-Host "2. Preparando requisição..." -ForegroundColor Yellow
$body = @{
    url = $Url
    waitForSelector = $WaitForSelector
    timeout = 30000
    captureScreenshot = $CaptureScreenshot
    checkAccessibility = $CheckAccessibility
    checkPerformance = $CheckPerformance
} | ConvertTo-Json

    Write-Host "   URL a analisar: $Url" -ForegroundColor Gray
    Write-Host "   API URL: $ApiUrl" -ForegroundColor Gray
Write-Host "   Capturar screenshot: $CaptureScreenshot" -ForegroundColor Gray
Write-Host "   Verificar acessibilidade: $CheckAccessibility" -ForegroundColor Gray
Write-Host "   Verificar performance: $CheckPerformance" -ForegroundColor Gray
Write-Host ""

# Executar análise
Write-Host "3. Executando análise..." -ForegroundColor Yellow
Write-Host "   Isso pode levar alguns segundos..." -ForegroundColor Gray
Write-Host ""

try {
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$ApiUrl/api/ai/analyze-frontend" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body `
        -TimeoutSec 120 `
        -ErrorAction Stop
    
    $endTime = Get-Date
    $duration = ($endTime - $startTime).TotalSeconds
    
    Write-Host "   ✓ Análise concluída em $([math]::Round($duration, 2)) segundos" -ForegroundColor Green
    Write-Host ""
    
    # Mostrar resultados
    Write-Host "📊 Resultados da Análise" -ForegroundColor Cyan
    Write-Host "   URL: $($response.url)" -ForegroundColor White
    Write-Host "   Analisado em: $($response.analyzedAt)" -ForegroundColor White
    Write-Host ""
    
    Write-Host "   🔴 Erros: $($response.errorCount)" -ForegroundColor $(if ($response.errorCount -gt 0) { "Red" } else { "Green" })
    Write-Host "   🟡 Avisos: $($response.warningCount)" -ForegroundColor $(if ($response.warningCount -gt 0) { "Yellow" } else { "Green" })
    Write-Host "   ♿ Problemas de acessibilidade: $($response.accessibilityIssues.Count)" -ForegroundColor $(if ($response.accessibilityIssues.Count -gt 0) { "Yellow" } else { "Green" })
    Write-Host "   🔗 Elementos quebrados: $($response.brokenElements.Count)" -ForegroundColor $(if ($response.brokenElements.Count -gt 0) { "Red" } else { "Green" })
    Write-Host ""
    
    # Performance
    Write-Host "   ⚡ Performance:" -ForegroundColor Cyan
    Write-Host "      Tempo de carregamento: $($response.performance.loadTime)ms" -ForegroundColor White
    Write-Host "      DOMContentLoaded: $($response.performance.domContentLoaded)ms" -ForegroundColor White
    if ($response.performance.firstContentfulPaint) {
        Write-Host "      First Contentful Paint: $($response.performance.firstContentfulPaint)ms" -ForegroundColor White
    }
    if ($response.performance.largestContentfulPaint) {
        Write-Host "      Largest Contentful Paint: $($response.performance.largestContentfulPaint)ms" -ForegroundColor White
    }
    Write-Host ""
    
    # Erros do console
    if ($response.consoleErrors.Count -gt 0) {
        Write-Host "   📝 Erros do Console:" -ForegroundColor Yellow
        $response.consoleErrors | ForEach-Object -First 5 {
            Write-Host "      [$($_.type)] $($_.text)" -ForegroundColor $(if ($_.type -eq "error") { "Red" } else { "Yellow" })
        }
        if ($response.consoleErrors.Count -gt 5) {
            Write-Host "      ... e mais $($response.consoleErrors.Count - 5) erros" -ForegroundColor Gray
        }
        Write-Host ""
    }
    
    # Problemas de acessibilidade
    if ($response.accessibilityIssues.Count -gt 0) {
        Write-Host "   ♿ Problemas de Acessibilidade:" -ForegroundColor Yellow
        $response.accessibilityIssues | ForEach-Object -First 5 {
            Write-Host "      [$($_.severity)] $($_.description)" -ForegroundColor $(if ($_.severity -eq "serious") { "Red" } else { "Yellow" })
        }
        if ($response.accessibilityIssues.Count -gt 5) {
            Write-Host "      ... e mais $($response.accessibilityIssues.Count - 5) problemas" -ForegroundColor Gray
        }
        Write-Host ""
    }
    
    # Arquivos gerados
    if ($response.screenshotPath) {
        Write-Host "   📸 Screenshot salvo em: $($response.screenshotPath)" -ForegroundColor Green
    }
    if ($response.reportPath) {
        Write-Host "   📄 Relatório salvo em: $($response.reportPath)" -ForegroundColor Green
    }
    Write-Host ""
    
    # Salvar resultado completo em arquivo
    $outputFile = "storage\temp\test-result-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
    $response | ConvertTo-Json -Depth 10 | Out-File -FilePath $outputFile -Encoding UTF8
    Write-Host "   💾 Resultado completo salvo em: $outputFile" -ForegroundColor Cyan
    Write-Host ""
    
    # Resumo final
    $totalIssues = $response.errorCount + $response.warningCount + $response.accessibilityIssues.Count + $response.brokenElements.Count
    if ($totalIssues -eq 0) {
        Write-Host "   ✅ Nenhum problema encontrado!" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Total de problemas encontrados: $totalIssues" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "   ✗ Erro ao executar análise" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "   Resposta: $responseBody" -ForegroundColor Red
    }
    exit 1
}

Write-Host ""
Write-Host "✅ Teste concluído!" -ForegroundColor Green

