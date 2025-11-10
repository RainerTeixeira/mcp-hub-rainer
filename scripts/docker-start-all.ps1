# Script para iniciar todos os serviços no Docker
# Este script inicia backend, frontend, banco de dados e MCPs

Write-Host "🚀 Iniciando Ecossistema Completo no Docker" -ForegroundColor Cyan
Write-Host ""

# Verificar se o Docker está rodando
Write-Host "1. Verificando Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version 2>&1
    Write-Host "   ✓ Docker encontrado: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Docker não encontrado!" -ForegroundColor Red
    Write-Host "   💡 Instale o Docker Desktop: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Verificar se o docker-compose está disponível
Write-Host "2. Verificando Docker Compose..." -ForegroundColor Yellow
try {
    $composeVersion = docker-compose --version 2>&1
    Write-Host "   ✓ Docker Compose encontrado: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Docker Compose não encontrado!" -ForegroundColor Red
    exit 1
}

# Verificar arquivo .env
Write-Host "3. Verificando arquivo .env..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "   ✓ Arquivo .env encontrado" -ForegroundColor Green
} else {
    Write-Host "   ✗ Arquivo .env não encontrado!" -ForegroundColor Red
    Write-Host "   💡 Copie o env.example para .env e configure as variáveis" -ForegroundColor Yellow
    exit 1
}

# Parar containers existentes
Write-Host "4. Parando containers existentes..." -ForegroundColor Yellow
docker-compose down 2>&1 | Out-Null
Write-Host "   ✓ Containers parados" -ForegroundColor Green

# Construir imagens
Write-Host "5. Construindo imagens Docker..." -ForegroundColor Yellow
Write-Host "   Isso pode levar alguns minutos na primeira execução..." -ForegroundColor Gray
docker-compose --profile dev --profile mcp build
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ✗ Erro ao construir imagens!" -ForegroundColor Red
    exit 1
}
Write-Host "   ✓ Imagens construídas com sucesso" -ForegroundColor Green

# Iniciar serviços
Write-Host "6. Iniciando serviços..." -ForegroundColor Yellow
Write-Host "   - PostgreSQL (banco de dados)" -ForegroundColor Gray
Write-Host "   - Backend API (porta 5000)" -ForegroundColor Gray
Write-Host "   - Frontend (porta 2600)" -ForegroundColor Gray
Write-Host "   - MCPs (code-intelligence, git-manager, filesystem, database-viewer)" -ForegroundColor Gray
Write-Host ""

docker-compose --profile dev --profile mcp up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ✗ Erro ao iniciar serviços!" -ForegroundColor Red
    exit 1
}

# Aguardar serviços iniciarem
Write-Host "7. Aguardando serviços iniciarem..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Verificar status dos serviços
Write-Host "8. Verificando status dos serviços..." -ForegroundColor Yellow
docker-compose ps

Write-Host ""
Write-Host "✅ Serviços iniciados!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Serviços disponíveis:" -ForegroundColor Cyan
Write-Host "   - Backend API: http://localhost:5000/api" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:2600" -ForegroundColor White
Write-Host "   - Swagger Docs: http://localhost:5000/api/docs" -ForegroundColor White
Write-Host "   - PostgreSQL: localhost:5432" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Testar análise de frontend:" -ForegroundColor Cyan
Write-Host "   POST http://localhost:5000/api/ai/analyze-frontend" -ForegroundColor White
Write-Host "   Body: { `"url`": `"http://localhost:2600`", `"captureScreenshot`": true }" -ForegroundColor White
Write-Host ""
Write-Host "📊 Ver logs:" -ForegroundColor Cyan
Write-Host "   docker-compose logs -f backend" -ForegroundColor White
Write-Host "   docker-compose logs -f frontend" -ForegroundColor White
Write-Host "   docker-compose logs -f postgres" -ForegroundColor White
Write-Host ""
Write-Host "🛑 Parar serviços:" -ForegroundColor Cyan
Write-Host "   docker-compose down" -ForegroundColor White
Write-Host ""

