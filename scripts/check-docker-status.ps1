# Script para verificar status dos serviços Docker

Write-Host "🔍 Verificando Status dos Serviços Docker" -ForegroundColor Cyan
Write-Host ""

# Verificar se Docker está rodando
Write-Host "1. Verificando Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version 2>&1
    Write-Host "   ✓ Docker: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Docker não encontrado!" -ForegroundColor Red
    exit 1
}

# Verificar containers
Write-Host "2. Verificando Containers..." -ForegroundColor Yellow
$containers = docker ps -a --format "{{.Names}}" 2>&1
if ($containers) {
    $ourContainers = $containers | Where-Object { $_ -match "rainers" }
    if ($ourContainers) {
        Write-Host "   Containers encontrados:" -ForegroundColor Green
        foreach ($container in $ourContainers) {
            $status = docker ps -a --filter "name=$container" --format "{{.Status}}" 2>&1
            Write-Host "   - $container : $status" -ForegroundColor White
        }
    } else {
        Write-Host "   ⚠ Nenhum container nosso encontrado" -ForegroundColor Yellow
        Write-Host "   Execute: .\scripts\docker-start-all.ps1" -ForegroundColor Gray
    }
} else {
    Write-Host "   ⚠ Nenhum container encontrado" -ForegroundColor Yellow
}

# Verificar imagens
Write-Host "3. Verificando Imagens..." -ForegroundColor Yellow
$images = docker images --format "{{.Repository}}:{{.Tag}}" 2>&1
if ($images) {
    $ourImages = $images | Where-Object { $_ -match "rainers|mcp-hub" }
    if ($ourImages) {
        Write-Host "   Imagens encontradas:" -ForegroundColor Green
        foreach ($image in $ourImages) {
            Write-Host "   - $image" -ForegroundColor White
        }
    } else {
        Write-Host "   ⚠ Nenhuma imagem nossa encontrada" -ForegroundColor Yellow
        Write-Host "   Execute: docker-compose build" -ForegroundColor Gray
    }
}

# Verificar docker-compose.yml
Write-Host "4. Verificando docker-compose.yml..." -ForegroundColor Yellow
if (Test-Path "docker-compose.yml") {
    Write-Host "   ✓ docker-compose.yml encontrado" -ForegroundColor Green
    
    # Tentar validar configuração
    try {
        $config = docker-compose config 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✓ Configuração válida" -ForegroundColor Green
        } else {
            Write-Host "   ✗ Erro na configuração" -ForegroundColor Red
            Write-Host "   $config" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ⚠ Não foi possível validar configuração" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ✗ docker-compose.yml não encontrado!" -ForegroundColor Red
    exit 1
}

# Verificar arquivo .env
Write-Host "5. Verificando .env..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "   ✓ .env encontrado" -ForegroundColor Green
} else {
    Write-Host "   ✗ .env não encontrado!" -ForegroundColor Red
    Write-Host "   💡 Copie env.example para .env" -ForegroundColor Yellow
}

# Testar conectividade dos serviços
Write-Host "6. Testando Conectividade..." -ForegroundColor Yellow

# Backend
try {
    $backendResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -Method GET -TimeoutSec 5 -ErrorAction Stop 2>&1
    Write-Host "   ✓ Backend respondendo (porta 5000)" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Backend não está respondendo (porta 5000)" -ForegroundColor Red
}

# Frontend
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:2600" -Method GET -TimeoutSec 5 -ErrorAction Stop 2>&1
    Write-Host "   ✓ Frontend respondendo (porta 2600)" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Frontend não está respondendo (porta 2600)" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ Verificação concluída!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Se os serviços não estão rodando: .\scripts\docker-start-all.ps1" -ForegroundColor White
Write-Host "   2. Se há erros: docker-compose logs -f" -ForegroundColor White
Write-Host "   3. Para reconstruir: docker-compose build --no-cache" -ForegroundColor White
Write-Host ""

