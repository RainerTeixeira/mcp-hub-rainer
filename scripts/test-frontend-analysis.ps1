# Script de teste para análise de frontend
# Este script testa a funcionalidade de análise de frontend com Playwright

Write-Host "🧪 Testando Análise de Frontend" -ForegroundColor Cyan
Write-Host ""

# Verificar se o Playwright está instalado
Write-Host "1. Verificando Playwright..." -ForegroundColor Yellow
try {
    $playwrightVersion = npx playwright --version 2>&1
    Write-Host "   ✓ Playwright instalado: $playwrightVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Playwright não encontrado" -ForegroundColor Red
    exit 1
}

# Verificar se o Chromium está instalado
Write-Host "2. Verificando navegador Chromium..." -ForegroundColor Yellow
$chromiumPath = "$env:LOCALAPPDATA\ms-playwright\chromium-*"
if (Test-Path $chromiumPath) {
    Write-Host "   ✓ Chromium instalado" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Chromium não encontrado, instalando..." -ForegroundColor Yellow
    npx playwright install chromium
}

# Verificar estrutura de diretórios
Write-Host "3. Verificando estrutura de diretórios..." -ForegroundColor Yellow
$directories = @("storage\temp", "memory\execution-logs", "templates")
foreach ($dir in $directories) {
    if (Test-Path $dir) {
        Write-Host "   ✓ $dir existe" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ $dir não existe, criando..." -ForegroundColor Yellow
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "   ✓ $dir criado" -ForegroundColor Green
    }
}

# Verificar se o servidor está rodando
Write-Host "4. Verificando servidor..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✓ Servidor rodando na porta 5000" -ForegroundColor Green
    }
} catch {
    Write-Host "   ⚠ Servidor não está rodando (isso é normal se ainda não foi iniciado)" -ForegroundColor Yellow
}

# Verificar build
Write-Host "5. Verificando build..." -ForegroundColor Yellow
if (Test-Path "dist") {
    $buildFiles = (Get-ChildItem -Path "dist" -Recurse -File).Count
    Write-Host "   ✓ Build encontrado ($buildFiles arquivos)" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Build não encontrado, execute 'npm run build'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Verificação concluída!" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "  1. Inicie o servidor: npm run start:dev" -ForegroundColor White
Write-Host "  2. Teste o endpoint: POST http://localhost:5000/api/ai/analyze-frontend" -ForegroundColor White
Write-Host "  3. Body: { `"url`": `"http://localhost:3000`", `"captureScreenshot`": true }" -ForegroundColor White
Write-Host ""

