# Script para testar se os serviços Docker estão funcionando

Write-Host "🧪 Testando Serviços Docker" -ForegroundColor Cyan
Write-Host ""

$results = @()

# 1. Verificar Docker
Write-Host "1. Verificando Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version 2>&1
    Write-Host "   ✅ Docker: $dockerVersion" -ForegroundColor Green
    $results += "Docker: OK"
} catch {
    Write-Host "   ❌ Docker não encontrado!" -ForegroundColor Red
    $results += "Docker: FALHOU"
    exit 1
}

# 2. Verificar containers
Write-Host "2. Verificando Containers..." -ForegroundColor Yellow
try {
    $containers = docker ps -a --format "{{.Names}}\t{{.Status}}" 2>&1
    $ourContainers = $containers | Where-Object { $_ -match "rainers" }
    
    if ($ourContainers) {
        Write-Host "   Containers encontrados:" -ForegroundColor Green
        foreach ($container in $ourContainers) {
            $parts = $container -split "`t"
            $name = $parts[0]
            $status = $parts[1]
            Write-Host "   - $name : $status" -ForegroundColor White
            
            if ($status -match "Up") {
                $results += "$name : RODANDO"
            } else {
                $results += "$name : PARADO"
            }
        }
    } else {
        Write-Host "   ⚠ Nenhum container encontrado" -ForegroundColor Yellow
        Write-Host "   Execute: docker-compose --profile dev --profile mcp up -d" -ForegroundColor Gray
        $results += "Containers: NENHUM ENCONTRADO"
    }
} catch {
    Write-Host "   ❌ Erro ao verificar containers" -ForegroundColor Red
    $results += "Containers: ERRO"
}

# 3. Testar Backend
Write-Host "3. Testando Backend (porta 5000)..." -ForegroundColor Yellow
try {
    $backendResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Backend respondendo" -ForegroundColor Green
    Write-Host "   Status: $($backendResponse.status)" -ForegroundColor Gray
    $results += "Backend: OK"
} catch {
    Write-Host "   ❌ Backend não está respondendo" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
    $results += "Backend: FALHOU"
}

# 4. Testar Frontend
Write-Host "4. Testando Frontend (porta 2600)..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:2600" -Method GET -TimeoutSec 5 -ErrorAction Stop
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "   ✅ Frontend respondendo" -ForegroundColor Green
        Write-Host "   Status Code: $($frontendResponse.StatusCode)" -ForegroundColor Gray
        $results += "Frontend: OK"
    }
} catch {
    Write-Host "   ❌ Frontend não está respondendo" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
    $results += "Frontend: FALHOU"
}

# 5. Testar PostgreSQL
Write-Host "5. Testando PostgreSQL (porta 5432)..." -ForegroundColor Yellow
try {
    $postgresStatus = docker ps --filter "name=rainers-mcp-hub-postgres" --format "{{.Status}}" 2>&1
    if ($postgresStatus -match "Up") {
        Write-Host "   ✅ PostgreSQL rodando" -ForegroundColor Green
        Write-Host "   Status: $postgresStatus" -ForegroundColor Gray
        $results += "PostgreSQL: OK"
    } else {
        Write-Host "   ❌ PostgreSQL não está rodando" -ForegroundColor Red
        $results += "PostgreSQL: FALHOU"
    }
} catch {
    Write-Host "   ❌ Erro ao verificar PostgreSQL" -ForegroundColor Red
    $results += "PostgreSQL: ERRO"
}

# 6. Testar Análise de Frontend
Write-Host "6. Testando Análise de Frontend..." -ForegroundColor Yellow
try {
    $body = @{
        url = "http://localhost:2600"
        waitForSelector = "body"
        captureScreenshot = $false
        checkAccessibility = $true
        checkPerformance = $true
        timeout = 30000
    } | ConvertTo-Json

    $analysisResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/ai/analyze-frontend" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body `
        -TimeoutSec 60 `
        -ErrorAction Stop

    Write-Host "   ✅ Análise de frontend funcionando" -ForegroundColor Green
    Write-Host "   Erros: $($analysisResponse.errorCount)" -ForegroundColor Gray
    Write-Host "   Avisos: $($analysisResponse.warningCount)" -ForegroundColor Gray
    $results += "Análise Frontend: OK"
} catch {
    Write-Host "   ⚠ Análise de frontend falhou (pode ser normal se frontend não estiver pronto)" -ForegroundColor Yellow
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
    $results += "Análise Frontend: FALHOU"
}

# Resumo
Write-Host ""
Write-Host "📊 Resumo dos Testes:" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan
foreach ($result in $results) {
    if ($result -match "OK") {
        Write-Host "   ✅ $result" -ForegroundColor Green
    } elseif ($result -match "RODANDO") {
        Write-Host "   ✅ $result" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $result" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📋 URLs:" -ForegroundColor Cyan
Write-Host "   - Backend: http://localhost:5000/api" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:2600" -ForegroundColor White
Write-Host "   - Swagger: http://localhost:5000/api/docs" -ForegroundColor White
Write-Host "   - Health: http://localhost:5000/api/health" -ForegroundColor White
Write-Host ""

# Verificar se há serviços parados
$failedServices = $results | Where-Object { $_ -match "FALHOU|PARADO|ERRO" }
if ($failedServices) {
    Write-Host "⚠ Alguns serviços não estão funcionando corretamente" -ForegroundColor Yellow
    Write-Host "   Execute: docker-compose logs -f" -ForegroundColor Gray
    Write-Host "   Para ver os logs e diagnosticar problemas" -ForegroundColor Gray
} else {
    Write-Host "✅ Todos os serviços estão funcionando!" -ForegroundColor Green
}

Write-Host ""

