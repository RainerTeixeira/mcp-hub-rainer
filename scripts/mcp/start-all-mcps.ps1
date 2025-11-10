# Script para iniciar todos os servidores MCP

Write-Host "🚀 Iniciando todos os servidores MCP..." -ForegroundColor Cyan

# Verificar Docker
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker não está rodando. Por favor, inicie o Docker primeiro." -ForegroundColor Red
    exit 1
}

# Verificar se a API está rodando (para Code Intelligence)
Write-Host "🔍 Verificando dependências..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ API está rodando" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  API não está respondendo. Code Intelligence pode não funcionar." -ForegroundColor Yellow
    Write-Host "💡 Inicie a API com: docker-compose --profile dev up -d app" -ForegroundColor Yellow
}

# Iniciar todos os MCPs
Write-Host "`n🐳 Iniciando containers MCP..." -ForegroundColor Cyan
docker-compose --profile mcp up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Todos os servidores MCP iniciados!" -ForegroundColor Green
    Write-Host "`n📋 Servidores disponíveis:" -ForegroundColor Cyan
    Write-Host "  🤖 Code Intelligence - Análise e refatoração de código" -ForegroundColor White
    Write-Host "  📦 Git Manager - Operações Git" -ForegroundColor White
    Write-Host "  📁 File System Manager - Gerenciamento de arquivos" -ForegroundColor White
    Write-Host "  🗄️  Database Viewer - Consultas ao banco" -ForegroundColor White
    
    Write-Host "`n📝 Comandos úteis:" -ForegroundColor Cyan
    Write-Host "  Ver logs: docker-compose --profile mcp logs -f" -ForegroundColor Gray
    Write-Host "  Ver status: docker-compose --profile mcp ps" -ForegroundColor Gray
    Write-Host "  Parar: docker-compose --profile mcp stop" -ForegroundColor Gray
    Write-Host "  Remover: docker-compose --profile mcp down" -ForegroundColor Gray
    
    Write-Host "`n📚 Documentação: docs/guides/MCP_COMPLETE_SETUP.md" -ForegroundColor Cyan
} else {
    Write-Host "❌ Erro ao iniciar os servidores MCP" -ForegroundColor Red
    exit 1
}

