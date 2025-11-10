# Script para criar arquivo .env
# Gera o arquivo .env necessário para a aplicação

param(
    [switch]$Force
)

Write-Host "Configurando arquivo .env..." -ForegroundColor Green

$envPath = ".env"
$envExamplePath = ".env.example"

# Verificar se já existe
if ((Test-Path $envPath) -and (-not $Force)) {
    Write-Host "Arquivo .env já existe. Use -Force para sobrescrever." -ForegroundColor Yellow
    exit 0
}

# Conteúdo do arquivo .env
$envContent = @"
# Configurações da Aplicação
NODE_ENV=development
PORT=3000
HOST=localhost
API_PREFIX=api/v1
APP_NAME=MCP Hub
APP_VERSION=4.0.0

# Banco de Dados
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mcp_hub_test?schema=public
DATABASE_PROVIDER=PRISMA
DB_POOL_MIN=2
DB_POOL_MAX=10
DB_CONNECTION_TIMEOUT=30000
DB_IDLE_TIMEOUT=10000

# Autenticação e Segurança
JWT_SECRET=your-super-secret-jwt-key-that-is-at-least-32-characters-long
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-super-secret-refresh-key-that-is-at-least-32-characters-long
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SECRET=your-super-secret-cookie-key-that-is-at-least-32-characters-long
PASSWORD_SALT_ROUNDS=12
PASSWORD_MIN_LENGTH=8

# CORS
CORS_ORIGIN="http://localhost:3000,http://localhost:3001,http://localhost:3002"
CORS_METHODS="GET,PUT,POST,DELETE,PATCH,OPTIONS"
CORS_CREDENTIALS=true

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log
LOG_MAX_SIZE=10m
LOG_MAX_FILES=5

# Limites de Taxa
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MESSAGE=Too many requests from this IP, please try again later.

# Cache
CACHE_ENABLED=true
CACHE_TTL=3600
CACHE_MAX=100

# Email (SMTP) - Opcional
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

# Docker/PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mcp_hub_test
PGADMIN_DEFAULT_EMAIL=admin@admin.com
PGADMIN_DEFAULT_PASSWORD=admin

# Desenvolvimento
DEBUG=mcp:*
NODE_OPTIONS=--max-old-space-size=4096
"@

# Criar arquivo .env
$envContent | Out-File -FilePath $envPath -Encoding UTF8

Write-Host "Arquivo .env criado com sucesso!" -ForegroundColor Green
Write-Host "Lembre-se de ajustar as configurações conforme necessário" -ForegroundColor Yellow

# Verificar se o PostgreSQL está rodando
Write-Host "`nVerificando PostgreSQL..." -ForegroundColor Blue
try {
    $pgTest = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
    if ($pgTest) {
        Write-Host "PostgreSQL encontrado: $($pgTest.Name)" -ForegroundColor Green
    } else {
        Write-Host "PostgreSQL não encontrado. Certifique-se de que está instalado e rodando." -ForegroundColor Yellow
    }
} catch {
    Write-Host "Não foi possível verificar o PostgreSQL" -ForegroundColor Yellow
}

Write-Host "`nPróximos passos:" -ForegroundColor Cyan
Write-Host "1. Ajuste as configurações no arquivo .env se necessário" -ForegroundColor White
Write-Host "2. Execute: npm run db:migrate (para configurar o banco)" -ForegroundColor White
Write-Host "3. Execute: npm run build (para compilar o projeto)" -ForegroundColor White
Write-Host "4. Execute: npm run start (para iniciar a aplicação)" -ForegroundColor White
