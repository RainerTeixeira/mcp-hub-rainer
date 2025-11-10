# Configurar variáveis de ambiente
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/mcp_hub?schema=public"

# Executar migrações do Prisma
Write-Host "Executando migrações do Prisma..." -ForegroundColor Cyan
npx prisma migrate dev --name init

# Gerar cliente do Prisma
Write-Host "Gerando cliente do Prisma..." -ForegroundColor Cyan
npx prisma generate
