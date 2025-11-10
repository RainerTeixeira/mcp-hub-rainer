# Script para iniciar o servidor em produção local
# Este script verifica todas as dependências e inicia o servidor

Write-Host "🚀 Iniciando Servidor em Produção Local" -ForegroundColor Cyan
Write-Host ""

# Verificar se o .env existe
Write-Host "1. Verificando arquivo .env..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "   ✓ Arquivo .env encontrado" -ForegroundColor Green
} else {
    Write-Host "   ✗ Arquivo .env não encontrado!" -ForegroundColor Red
    Write-Host "   ⚠ Copie o env.example para .env e configure as variáveis" -ForegroundColor Yellow
    exit 1
}

# Verificar se o banco de dados está rodando
Write-Host "2. Verificando banco de dados..." -ForegroundColor Yellow
try {
    $dbCheck = docker ps --filter "name=rainers-mcp-hub-postgres" --format "{{.Status}}" 2>&1
    if ($dbCheck -match "Up") {
        Write-Host "   ✓ Banco de dados PostgreSQL rodando" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Banco de dados não está rodando" -ForegroundColor Yellow
        Write-Host "   💡 Execute: docker-compose up -d postgres" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ⚠ Docker não encontrado ou banco não está rodando" -ForegroundColor Yellow
}

# Verificar build
Write-Host "3. Verificando build..." -ForegroundColor Yellow
if (Test-Path "dist") {
    $buildFiles = (Get-ChildItem -Path "dist" -Recurse -File).Count
    Write-Host "   ✓ Build encontrado ($buildFiles arquivos)" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Build não encontrado, compilando..." -ForegroundColor Yellow
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ✗ Erro ao compilar!" -ForegroundColor Red
        exit 1
    }
    Write-Host "   ✓ Build concluído" -ForegroundColor Green
}

# Verificar Playwright
Write-Host "4. Verificando Playwright..." -ForegroundColor Yellow
try {
    $playwrightVersion = npx playwright --version 2>&1
    Write-Host "   ✓ Playwright instalado: $playwrightVersion" -ForegroundColor Green
} catch {
    Write-Host "   ⚠ Playwright não encontrado, instalando..." -ForegroundColor Yellow
    npm install playwright
    npx playwright install chromium
}

# Verificar estrutura de diretórios
Write-Host "5. Verificando estrutura de diretórios..." -ForegroundColor Yellow
$directories = @("storage\temp", "storage\uploads", "memory\execution-logs", "memory\learning", "templates")
foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "   ✓ Criado: $dir" -ForegroundColor Green
    }
}

# Verificar dependências
Write-Host "6. Verificando dependências..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "   ✓ Dependências instaladas" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Instalando dependências..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "✅ Verificações concluídas!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Inicie o banco de dados: docker-compose up -d postgres" -ForegroundColor White
Write-Host "   2. Execute as migrações: npm run prisma:migrate" -ForegroundColor White
Write-Host "   3. Inicie o servidor: npm run start:dev" -ForegroundColor White
Write-Host "   4. Acesse a API: http://localhost:5000/api" -ForegroundColor White
Write-Host "   5. Acesse a documentação: http://localhost:5000/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Teste a análise de frontend:" -ForegroundColor Cyan
Write-Host "   POST http://localhost:5000/api/ai/analyze-frontend" -ForegroundColor White
Write-Host "   Body: { `"url`": `"http://localhost:2600`", `"captureScreenshot`": true }" -ForegroundColor White
Write-Host "   Ou execute: .\scripts\test-frontend-endpoint.ps1" -ForegroundColor White
Write-Host ""

