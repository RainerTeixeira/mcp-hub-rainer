import { execSync } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';

// Carrega as variáveis de ambiente do arquivo .env
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

// Configura a variável de ambiente para o Prisma
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/mcp_hub?schema=public';

async function runMigrations() {
  try {
    console.log('🚀 Iniciando migrações do banco de dados...');
    console.log(`📡 Conectando em: ${process.env.DATABASE_URL}`);
    
    // Verifica se o Prisma CLI está instalado
    try {
      const prismaVersion = execSync('npx prisma --version', { stdio: 'pipe' });
      console.log(`🔍 Prisma CLI encontrado: ${prismaVersion.toString().trim()}`);
    } catch (error) {
      console.error('❌ Erro: Prisma CLI não encontrado. Instalando...');
      execSync('npm install -D prisma', { stdio: 'inherit' });
    }

    // Cria uma migração inicial se não existir
    console.log('🔄 Criando migração inicial...');
    execSync('npx prisma migrate dev --name init --create-only', { stdio: 'inherit' });
    
    // Aplica as migrações
    console.log('🚀 Aplicando migrações...');
    execSync('npx prisma migrate deploy', { stdio: 'inherit' });
    
    // Gera o cliente Prisma
    console.log('⚡ Gerando cliente Prisma...');
    execSync('npx prisma generate', { stdio: 'inherit' });
    
    console.log('✅ Migrações concluídas com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao executar migrações:', error);
    process.exit(1);
  }
}

runMigrations();
