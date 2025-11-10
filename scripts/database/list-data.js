const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listTableData() {
  try {
    console.log('=== DADOS DAS TABELAS ===\n');
    
    // Listar usuários
    console.log('=== USUÁRIOS ===');
    const users = await prisma.user.findMany();
    console.table(users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive
    })));
    
    // Listar workflows
    console.log('\n=== WORKFLOWS ===');
    const workflows = await prisma.workflow.findMany({
      include: { steps: true },
      take: 5
    });
    console.table(workflows.map(w => ({
      id: w.id,
      name: w.name,
      type: w.type,
      status: w.status,
      steps: w.steps.length
    })));
    
    // Listar outras tabelas
    const tables = [
      { name: 'RefreshToken', model: prisma.refreshToken },
      { name: 'ai_sessions', model: prisma.ai_sessions },
      { name: 'auth_tokens', model: prisma.auth_tokens },
      { name: 'health_checks', model: prisma.health_checks },
      { name: 'user_preferences', model: prisma.user_preferences },
      { name: 'user_sessions', model: prisma.user_sessions }
    ];
    
    for (const { name, model } of tables) {
      try {
        console.log(`\n=== ${name.toUpperCase()} ===`);
        const data = await model.findMany({ take: 5 });
        if (data.length > 0) {
          console.table(data);
        } else {
          console.log('Nenhum registro encontrado.');
        }
      } catch (error) {
        console.log(`Erro ao acessar a tabela ${name}:`, error.message);
      }
    }
    
  } catch (error) {
    console.error('Erro ao listar dados:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listTableData();
