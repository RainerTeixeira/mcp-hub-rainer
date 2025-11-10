# Script para Iniciar Serviços MCP
# Inicia todos os serviços MCP necessários para o chat

param(
    [switch]$Background,
    [switch]$Verbose
)

Write-Host "🚀 Iniciando Serviços MCP..." -ForegroundColor Green

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Execute este script no diretório raiz do projeto" -ForegroundColor Red
    exit 1
}

# Verificar se o projeto está compilado
if (-not (Test-Path "dist\server.js")) {
    Write-Host "🔨 Compilando projeto..." -ForegroundColor Yellow
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erro na compilação" -ForegroundColor Red
        exit 1
    }
}

# Função para verificar se uma porta está em uso
function Test-Port {
    param([int]$Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $null -ne $connection
}

# Função para iniciar serviço
function Start-MCPService {
    param(
        [string]$Name,
        [string]$Command,
        [array]$Arguments,
        [int]$Port,
        [hashtable]$Env = @{}
    )
    
    if (Test-Port $Port) {
        Write-Host "⚠️  $Name já está rodando na porta $Port" -ForegroundColor Yellow
        return $true
    }
    
    Write-Host "🔄 Iniciando $Name..." -ForegroundColor Blue
    
    $processArgs = @{
        FilePath = $Command
        ArgumentList = $Arguments
        PassThru = $true
        WindowStyle = if ($Background) { "Hidden" } else { "Normal" }
    }
    
    if ($Env.Count -gt 0) {
        $processArgs.Environment = $Env
    }
    
    try {
        $process = Start-Process @processArgs
        Start-Sleep -Seconds 2
        
        if (Test-Port $Port) {
            Write-Host "✅ $Name iniciado com sucesso (PID: $($process.Id))" -ForegroundColor Green
            return $true
        } else {
            Write-Host "❌ $Name falhou ao iniciar" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "❌ Erro ao iniciar $Name`: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Iniciar serviços MCP
$services = @(
    @{
        Name = "MCP Hub"
        Command = "node"
        Args = @("dist\server.js")
        Port = 3000
        Env = @{
            NODE_ENV = "production"
            MCP_CONFIG_PATH = "configs\mcp-config.json"
        }
    },
    @{
        Name = "Database Viewer"
        Command = "node"
        Args = @("dist\src\modules\search\search.service.js")
        Port = 3001
        Env = @{
            DB_CONFIG = "configs\mcp-db-viewer.json"
        }
    },
    @{
        Name = "Web Search"
        Command = "node"
        Args = @("dist\src\modules\search\search.service.js")
        Port = 3002
        Env = @{
            SEARCH_CONFIG = "configs\mcp-web-search.json"
        }
    }
)

$successCount = 0
foreach ($service in $services) {
    if (Start-MCPService @service) {
        $successCount++
    }
}

# Iniciar Playwright MCP (se disponível)
Write-Host "`n🎭 Verificando Playwright MCP..." -ForegroundColor Blue
try {
    $playwrightProcess = Start-Process -FilePath "npx" -ArgumentList "@playwright/mcp@latest" -PassThru -WindowStyle (if ($Background) { "Hidden" } else { "Normal" })
    Start-Sleep -Seconds 3
    
    if (Test-Port 2500) {
        Write-Host "✅ Playwright MCP iniciado (PID: $($playwrightProcess.Id))" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host "⚠️  Playwright MCP pode não ter iniciado corretamente" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "⚠️  Playwright MCP não disponível: $($_.Exception.Message)" -ForegroundColor Yellow
}

# Resumo
Write-Host "`n📊 Resumo dos Serviços:" -ForegroundColor Cyan
Write-Host "✅ Serviços iniciados: $successCount" -ForegroundColor Green
Write-Host "❌ Serviços com falha: $($services.Count + 1 - $successCount)" -ForegroundColor Red

if ($successCount -gt 0) {
    Write-Host "`n🎉 Serviços MCP prontos para uso!" -ForegroundColor Green
    Write-Host "`n📋 URLs disponíveis:" -ForegroundColor Cyan
    Write-Host "• MCP Hub: http://localhost:3000" -ForegroundColor White
    Write-Host "• Database Viewer: http://localhost:3001" -ForegroundColor White
    Write-Host "• Web Search: http://localhost:3002" -ForegroundColor White
    Write-Host "• Playwright: http://localhost:2500" -ForegroundColor White
    
    Write-Host "`n💡 Comandos no chat:" -ForegroundColor Cyan
    Write-Host "• @database - Acessar banco de dados" -ForegroundColor White
    Write-Host "• @search - Buscar na web" -ForegroundColor White
    Write-Host "• @browser - Automação de navegador" -ForegroundColor White
}

if (-not $Background) {
    Write-Host "`n⏹️  Pressione Ctrl+C para parar os serviços" -ForegroundColor Yellow
    try {
        while ($true) {
            Start-Sleep -Seconds 1
        }
    }
    catch {
        Write-Host "`n🛑 Parando serviços..." -ForegroundColor Yellow
    }
}
