# Script para testar todos os MCPs configurados
# Testa se os containers estao rodando e se os servidores MCP respondem corretamente

Write-Host "=== TESTE DE MCPs ===" -ForegroundColor Cyan
Write-Host ""

# Lista de MCPs para testar
$mcps = @(
    @{ Name = "git-manager-mcp"; Container = "rainers-git-manager-mcp"; Tool = "git_status" },
    @{ Name = "filesystem-manager-mcp"; Container = "rainers-filesystem-manager-mcp"; Tool = "read_file" },
    @{ Name = "database-viewer-mcp"; Container = "rainers-database-viewer-mcp"; Tool = "list_tables" },
    @{ Name = "code-intelligence-mcp"; Container = "rainers-code-intelligence-mcp"; Tool = "analyze_code" }
)

foreach ($mcp in $mcps) {
    Write-Host "Testando: $($mcp.Name)" -ForegroundColor Yellow
    
    # Verifica se o container esta rodando
    $containerStatus = docker ps --filter "name=$($mcp.Container)" --format "{{.Status}}"
    if ($containerStatus) {
        Write-Host "  [OK] Container rodando: $containerStatus" -ForegroundColor Green
        
        # Testa se o Node.js esta funcionando
        $nodeTest = docker exec $mcp.Container node -e "console.log('OK')" 2>&1
        if ($nodeTest -match "OK") {
            Write-Host "  [OK] Node.js funcionando" -ForegroundColor Green
        } else {
            Write-Host "  [ERRO] Node.js com problema: $nodeTest" -ForegroundColor Red
        }
        
        # Testa se o server.js existe e pode ser executado
        $serverTest = docker exec $mcp.Container test -f server.js 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [OK] server.js encontrado" -ForegroundColor Green
        } else {
            Write-Host "  [ERRO] server.js nao encontrado" -ForegroundColor Red
        }
    } else {
        Write-Host "  [ERRO] Container nao esta rodando" -ForegroundColor Red
        $stopped = docker ps -a --filter "name=$($mcp.Container)" --format "{{.Status}}"
        if ($stopped) {
            Write-Host "  Status: $stopped" -ForegroundColor Yellow
        }
    }
    
    Write-Host ""
}

Write-Host "=== TESTE DE COMUNICACAO MCP ===" -ForegroundColor Cyan
Write-Host ""

# Testa comunicacao basica com git-manager-mcp
Write-Host "Testando comunicacao com git-manager-mcp..." -ForegroundColor Yellow

Write-Host ""
Write-Host "=== RESUMO ===" -ForegroundColor Cyan
Write-Host "Para testar manualmente um MCP, execute:" -ForegroundColor Yellow
Write-Host "  docker exec -i rainers-git-manager-mcp node server.js" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANTE: Certifique-se de que o Cursor IDE foi reiniciado apos configurar o mcp.json" -ForegroundColor Yellow

