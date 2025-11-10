# Script de Configuração MCP para Chat
# Executa a configuração automática do MCP no Claude Desktop

param(
    [switch]$Force,
    [string]$ConfigPath = "$env:APPDATA\Claude\claude_desktop_config.json"
)

Write-Host "🚀 Configurando MCP para Chat..." -ForegroundColor Green

# Verificar se o Claude Desktop está instalado
$claudeDir = Split-Path $ConfigPath -Parent
if (-not (Test-Path $claudeDir)) {
    Write-Host "❌ Diretório do Claude Desktop não encontrado: $claudeDir" -ForegroundColor Red
    Write-Host "💡 Instale o Claude Desktop primeiro: https://claude.ai/download" -ForegroundColor Yellow
    exit 1
}

# Criar backup da configuração existente
if (Test-Path $ConfigPath) {
    if (-not $Force) {
        $backup = "$ConfigPath.backup.$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Copy-Item $ConfigPath $backup
        Write-Host "📋 Backup criado: $backup" -ForegroundColor Yellow
    }
}

# Configuração MCP
$mcpConfig = @{
    mcpServers = @{
        "mcp-hub" = @{
            command = "node"
            args = @("C:\Desenvolvimento\MCPs\dist\server.js")
            env = @{
                NODE_ENV = "production"
                MCP_CONFIG_PATH = "C:\Desenvolvimento\MCPs\configs\mcp-config.json"
            }
        }
        "database-viewer" = @{
            command = "node"
            args = @("C:\Desenvolvimento\MCPs\dist\src\modules\search\search.service.js")
            env = @{
                DB_CONFIG = "C:\Desenvolvimento\MCPs\configs\mcp-db-viewer.json"
            }
        }
        "web-search" = @{
            command = "node"
            args = @("C:\Desenvolvimento\MCPs\dist\src\modules\search\search.service.js")
            env = @{
                SEARCH_CONFIG = "C:\Desenvolvimento\MCPs\configs\mcp-web-search.json"
            }
        }
        "playwright" = @{
            command = "npx"
            args = @("@playwright/mcp@latest")
            memory = @{
                enabled = $true
                persist = $true
                persistencePath = "C:\Desenvolvimento\MCPs\memory"
                maxMemories = 1000
                autoSaveInterval = 30000
                contextWindowSize = 20
                embeddingModel = "all-MiniLM-L6-v2"
            }
            server = @{
                host = "localhost"
                port = 2500
                logLevel = "info"
            }
            browser = @{
                headless = $true
                timeout = 30000
            }
        }
    }
}

# Converter para JSON e salvar
$jsonConfig = $mcpConfig | ConvertTo-Json -Depth 10
$jsonConfig | Out-File -FilePath $ConfigPath -Encoding UTF8

Write-Host "✅ Configuração MCP salva em: $ConfigPath" -ForegroundColor Green

# Verificar se o projeto está compilado
if (-not (Test-Path "C:\Desenvolvimento\MCPs\dist\server.js")) {
    Write-Host "⚠️  Projeto não compilado. Executando build..." -ForegroundColor Yellow
    Set-Location "C:\Desenvolvimento\MCPs"
    npm run build
}

# Verificar dependências
Write-Host "🔍 Verificando dependências..." -ForegroundColor Blue
if (-not (Get-Command "node" -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js não encontrado. Instale: https://nodejs.org" -ForegroundColor Red
    exit 1
}

if (-not (Get-Command "npx" -ErrorAction SilentlyContinue)) {
    Write-Host "❌ NPX não encontrado. Instale Node.js: https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Testar conectividade
Write-Host "🧪 Testando conectividade..." -ForegroundColor Blue

# Verificar se as portas estão livres
$ports = @(3001, 2500)
foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "⚠️  Porta $port já está em uso" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Porta $port disponível" -ForegroundColor Green
    }
}

Write-Host "`n🎉 Configuração MCP concluída!" -ForegroundColor Green
Write-Host "`n📋 Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Reinicie o Claude Desktop" -ForegroundColor White
Write-Host "2. Execute: npm run start:mcp (para iniciar os serviços)" -ForegroundColor White
Write-Host "3. Use @database, @search, @browser no chat" -ForegroundColor White
Write-Host "`n📖 Documentação: docs/guides/mcp-chat-setup.md" -ForegroundColor Cyan
