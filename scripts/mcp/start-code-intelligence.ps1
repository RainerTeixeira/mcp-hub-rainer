# Script para iniciar o servidor MCP Code Intelligence

Write-Host "🚀 Iniciando Code Intelligence MCP Server..." -ForegroundColor Cyan

# Verificar se Docker está rodando
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker não está rodando. Por favor, inicie o Docker primeiro." -ForegroundColor Red
    exit 1
}

# Verificar se a API está rodando
Write-Host "🔍 Verificando se a API está rodando..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ API está rodando" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  API não está respondendo em http://localhost:4000" -ForegroundColor Yellow
    Write-Host "💡 Inicie a API primeiro com: docker-compose up -d app" -ForegroundColor Yellow
}

# Iniciar o servidor MCP
Write-Host "🐳 Iniciando container MCP..." -ForegroundColor Cyan
docker-compose --profile mcp up -d code-intelligence-mcp

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Servidor MCP Code Intelligence iniciado!" -ForegroundColor Green
    Write-Host "📋 Container: rainers-code-intelligence-mcp" -ForegroundColor Cyan
    Write-Host "📝 Para ver logs: docker logs -f rainers-code-intelligence-mcp" -ForegroundColor Cyan
    Write-Host "🛑 Para parar: docker-compose --profile mcp stop code-intelligence-mcp" -ForegroundColor Cyan
} else {
    Write-Host "❌ Erro ao iniciar o servidor MCP" -ForegroundColor Red
    exit 1
}

