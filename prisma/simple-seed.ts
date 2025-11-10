import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed simplificado do banco de dados...');

  // 1. Verificar se a tabela de usuários existe
  try {
    await prisma.$queryRaw`SELECT 1 FROM "users" LIMIT 1`;
    console.log('✅ Tabela de usuários encontrada.');
  } catch (error) {
    console.error('❌ Tabela de usuários não encontrada. Certifique-se de que as migrações foram executadas.');
    return;
  }

  // 2. Limpar dados existentes
  console.log('🧹 Limpando dados existentes...');
  try {
    await prisma.user.deleteMany({});
    console.log('✅ Dados antigos removidos com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao limpar dados existentes:', error);
    return;
  }

  // 3. Criar usuários de exemplo
  console.log('👥 Criando usuários...');
  try {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);
    const moderatorPassword = await bcrypt.hash('moderator123', 10);

    const admin = await prisma.user.create({
      data: {
        email: 'admin@rainersmcp.com',
        name: 'Administrador',
        password: adminPassword,
        role: UserRole.ADMIN,
        isActive: true,
      },
    });

    const user1 = await prisma.user.create({
      data: {
        email: 'user1@rainersmcp.com',
        name: 'Usuário Comum 1',
        password: userPassword,
        role: UserRole.USER,
        isActive: true,
      },
    });

    const user2 = await prisma.user.create({
      data: {
        email: 'user2@rainersmcp.com',
        name: 'Usuário Comum 2',
        password: userPassword,
        role: UserRole.USER,
        isActive: true,
      },
    });

    const moderator = await prisma.user.create({
      data: {
        email: 'moderator@rainersmcp.com',
        name: 'Moderador',
        password: moderatorPassword,
        role: UserRole.MODERATOR,
        isActive: true,
      },
    });

    console.log('✅ Usuários criados com sucesso!');
    
    // 4. Tentar criar refresh tokens se a tabela existir
    try {
      await prisma.$queryRaw`SELECT 1 FROM "refresh_tokens" LIMIT 1`;
      
      console.log('🔑 Criando refresh tokens...');
      const users = [admin, user1, user2, moderator];
      
      for (const user of users) {
        await prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: `refresh-token-${Math.random().toString(36).substring(2, 15)}`,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
          },
        });
      }
      
      console.log('✅ Refresh tokens criados com sucesso!');
    } catch (error) {
      console.log('ℹ️  Tabela de refresh tokens não encontrada, pulando...');
    }

    console.log('\n🎉 Seed do banco de dados concluído com sucesso!');
    console.log('\n🔑 Credenciais de acesso:');
    console.log('- Admin: admin@rainersmcp.com / admin123');
    console.log('- Usuário 1: user1@rainersmcp.com / user123');
    console.log('- Usuário 2: user2@rainersmcp.com / user123');
    console.log('- Moderador: moderator@rainersmcp.com / moderator123');
    console.log('\n🚀 Aplicação pronta para uso!');

  } catch (error) {
    console.error('❌ Erro ao criar usuários:', error);
  }
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
