# Script simples para iniciar serviços Docker
# Execute: pwsh -ExecutionPolicy Bypass -File INICIAR_SERVICOS.ps1

Write-Host "🚀 Iniciando Serviços Docker" -ForegroundColor Cyan
Write-Host ""

# Verificar Docker
Write-Host "1. Verificando Docker..." -ForegroundColor Yellow
docker --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker não encontrado!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker encontrado" -ForegroundColor Green
Write-Host ""

# Parar containers existentes
Write-Host "2. Parando containers existentes..." -ForegroundColor Yellow
docker-compose down
Write-Host ""

# Construir imagens
Write-Host "3. Construindo imagens..." -ForegroundColor Yellow
Write-Host "   Isso pode levar alguns minutos..." -ForegroundColor Gray
docker-compose --profile dev --profile mcp build
Write-Host ""

# Iniciar serviços
Write-Host "4. Iniciando serviços..." -ForegroundColor Yellow
docker-compose --profile dev --profile mcp up -d
Write-Host ""

# Aguardar inicialização
Write-Host "5. Aguardando serviços iniciarem..." -ForegroundColor Yellow
Start-Sleep -Seconds 15
Write-Host ""

# Verificar status
Write-Host "6. Verificando status..." -ForegroundColor Yellow
docker-compose ps
Write-Host ""

Write-Host "✅ Serviços iniciados!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 URLs:" -ForegroundColor Cyan
Write-Host "   - Backend: http://localhost:5000/api" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:2600" -ForegroundColor White
Write-Host "   - Swagger: http://localhost:5000/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "📊 Ver logs:" -ForegroundColor Cyan
Write-Host "   docker-compose logs -f" -ForegroundColor White
Write-Host ""

