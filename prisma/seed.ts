import 'dotenv/config';
import {
  PrismaClient,
  UserRole,
  WorkflowType,
  WorkflowStatus,
  AIServiceProvider,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

// Função para criar UUID
function uuid() {
  return uuidv4();
}

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpar tudo
  await prisma.searchHistory.deleteMany({});
  await prisma.searchIndex.deleteMany({});
  await prisma.codeAnalysis.deleteMany({});
  await prisma.workflowStep.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('✅ Banco limpo!');

  // USUÁRIOS
  const adminPwd = await bcrypt.hash('admin123', 10);
  const userPwd = await bcrypt.hash('user123', 10);
  const guestPwd = await bcrypt.hash('guest', 10);

  const admin = await prisma.user.create({
    data: {
      id: uuid(),
      email: 'admin@rainersmcp.com',
      name: 'Admin',
      password: adminPwd,
      role: UserRole.ADMIN,
      isActive: true,
      emailVerified: true,
    },
  });
  const user = await prisma.user.create({
    data: {
      id: uuid(),
      email: 'user@rainersmcp.com',
      name: 'Usuário',
      password: userPwd,
      role: UserRole.USER,
      isActive: true,
      emailVerified: true,
    },
  });
  const guest = await prisma.user.create({
    data: {
      id: uuid(),
      email: 'guest@rainersmcp.com',
      name: 'Guest',
      password: guestPwd,
      role: UserRole.GUEST,
      isActive: false,
    },
  });
  const mod = await prisma.user.create({
    data: {
      id: uuid(),
      email: 'moderator@rainersmcp.com',
      name: 'Moderator',
      password: adminPwd,
      role: UserRole.MODERATOR,
      isActive: true,
    },
  });

  const users = [admin, user, guest, mod];

  // REFRESHTOKENS
  for (const u of [admin, user, mod, guest]) {
    await prisma.refreshToken.create({
      data: {
        id: uuid(),
        token: `refresh-${uuid()}`,
        userId: u.id,
        expiresAt: new Date(Date.now() + 15 * 86400000),
      },
    });
  }

  // WORKFLOWS de todos os tipos
  const workflows: { id: string }[] = [];
  const tipoStatus: [WorkflowType, WorkflowStatus][] = [
    [WorkflowType.PROCESS, WorkflowStatus.COMPLETED],
    [WorkflowType.APPROVAL, WorkflowStatus.IN_PROGRESS],
    [WorkflowType.NOTIFICATION, WorkflowStatus.PENDING],
    [WorkflowType.AUTOMATED, WorkflowStatus.DRAFT],
    [WorkflowType.SCHEDULED, WorkflowStatus.PENDING],
    [WorkflowType.MANUAL, WorkflowStatus.IN_PROGRESS],
    [WorkflowType.INTEGRATION, WorkflowStatus.COMPLETED],
  ];
  for (let i = 0; i < tipoStatus.length; i++) {
    const [type, status] = tipoStatus[i];
    const w = await prisma.workflow.create({
      data: {
        id: uuid(),
        name: `${type} - ${status}`,
        type,
        status,
        description: `Workflow ${type}`,
        userId: users[i % users.length].id,
        priority: 1 + i,
        metadata: {
          integration: type === 'INTEGRATION',
          source: type === 'INTEGRATION' ? 'cloud' : undefined,
        },
        config: {
          tag: `Demo-${type}`,
        },
      },
    });
    workflows.push(w);

    // Steps
    const nsteps = type === WorkflowType.MANUAL ? 2 : 3;
    for (let j = 0; j < nsteps; j++) {
      await prisma.workflowStep.create({
        data: {
          id: uuid(),
          name: `Step ${j + 1} - ${w.name}`,
          workflowId: w.id,
          type: ['START', 'ACTION', 'END'][j % 3] || 'ACTION',
          order: j + 1,
          status: status,
          metadata: { fromSeed: true },
        },
      });
    }
  }

  // AI Sessions + messages
  await prisma.ai_sessions.create({
    data: {
      id: uuid(),
      name: 'Sessão OpenAI',
      model: 'gpt-4',
      provider: AIServiceProvider.OPENAI,
      userId: admin.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      ai_messages: {
        create: [
          {
            id: uuid(),
            role: 'user',
            content: 'Olá, IA!',
            createdAt: new Date(),
          },
          {
            id: uuid(),
            role: 'assistant',
            content: 'Olá! Em que posso ajudar?',
            createdAt: new Date(),
          },
        ],
      },
    },
  });

  await prisma.ai_sessions.create({
    data: {
      id: uuid(),
      name: 'Sessão Claude',
      model: 'claude',
      provider: AIServiceProvider.ANTHROPIC,
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      ai_messages: {
        create: [
          {
            id: uuid(),
            role: 'user',
            content: 'Explique IA do seed.',
            createdAt: new Date(Date.now() - 86400000 * 2),
          },
          {
            id: uuid(),
            role: 'assistant',
            content: 'Claro! A IA simula interações...',
            createdAt: new Date(),
          },
        ],
      },
    },
  });

  // AUTH TOKENS + USER SESSIONS
  const accessTokenAdmin = await prisma.auth_tokens.create({
    data: {
      id: uuid(),
      token: `access-${uuid()}`,
      type: 'ACCESS',
      expiresAt: new Date(Date.now() + 3600 * 1000),
      isRevoked: false,
      ipAddress: '127.0.0.1',
      userAgent: 'seed-agent/1.0',
      metadata: { seed: true },
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: admin.id,
    },
  });
  const accessTokenUser = await prisma.auth_tokens.create({
    data: {
      id: uuid(),
      token: `access-${uuid()}`,
      type: 'ACCESS',
      expiresAt: new Date(Date.now() + 3600 * 1000),
      isRevoked: false,
      ipAddress: '127.0.0.1',
      userAgent: 'seed-agent/1.0',
      metadata: { seed: true },
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: user.id,
    },
  });

  await prisma.user_sessions.create({
    data: {
      id: uuid(),
      ipAddress: '127.0.0.1',
      userAgent: 'Chrome/seed',
      deviceId: 'device-seed-admin',
      isActive: true,
      lastActivity: new Date(),
      metadata: { seed: true },
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: admin.id,
      authTokenId: accessTokenAdmin.id,
    },
  });
  await prisma.user_sessions.create({
    data: {
      id: uuid(),
      ipAddress: '127.0.0.1',
      userAgent: 'Firefox/seed',
      deviceId: 'device-seed-user',
      isActive: true,
      lastActivity: new Date(),
      metadata: { seed: true },
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: user.id,
      authTokenId: accessTokenUser.id,
    },
  });

  // USER PREFERENCES
  for (const u of [admin, user]) {
    await prisma.user_preferences.create({
      data: {
        id: uuid(),
        key: 'theme',
        value: 'dark',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: u.id,
      },
    });
    await prisma.user_preferences.create({
      data: {
        id: uuid(),
        key: 'language',
        value: 'pt-BR',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: u.id,
      },
    });
  }

  // HEALTH CHECKS
  await prisma.health_checks.create({
    data: {
      id: uuid(),
      name: 'database',
      status: 'UP',
      details: { latencyMs: 18 },
      responseTime: 18,
      checkedAt: new Date(),
      userId: admin.id,
    },
  });
  await prisma.health_checks.create({
    data: {
      id: uuid(),
      name: 'cache',
      status: 'UP',
      details: { provider: 'memory' },
      responseTime: 2,
      checkedAt: new Date(),
      userId: user.id,
    },
  });

  // SYSTEM METRICS
  await prisma.system_metrics.createMany({
    data: [
      {
        id: uuid(),
        name: 'cpu_usage',
        value: 23.5,
        unit: '%',
        recordedAt: new Date(),
        metadata: { seed: true },
      },
      {
        id: uuid(),
        name: 'memory_usage',
        value: 65.2,
        unit: '%',
        recordedAt: new Date(),
        metadata: { seed: true },
      },
      {
        id: uuid(),
        name: 'disk_free_gb',
        value: 120.1,
        unit: 'GB',
        recordedAt: new Date(),
        metadata: { seed: true },
      },
    ],
  });

  // Histórico de busca
  for (let n = 0; n < 8; n++) {
    await prisma.searchHistory.create({
      data: {
        id: uuid(),
        query: `busca-teste-${n}`,
        userId: users[n % users.length].id,
        createdAt: new Date(Date.now() - n * 3600000),
        filters: {},
        results: { count: (n + 1) * 2 },
      },
    });
  }

  // CodeAnalysis
  await prisma.codeAnalysis.create({
    data: {
      id: uuid(),
      content: 'function sum(a,b){return a+b}',
      language: 'typescript',
      type: 'function',
      userId: admin.id,
      score: 93.2,
      metrics: {
        create: [
          { id: uuid(), name: 'Coverage', value: 98, type: 'percent' },
          { id: uuid(), name: 'Complexity', value: 3, type: 'simple' },
          { id: uuid(), name: 'Maintainability', value: 85, type: 'score' },
          { id: uuid(), name: 'Duplications', value: 0, type: 'count' },
        ],
      },
      suggestions: ['Melhore nomes de variáveis.'],
    },
  });

  // SearchIndex EXEMPLOS
  // 1 exemplo original + indexar cada workflow
  await prisma.searchIndex.create({
    data: {
      id: uuid(),
      entityType: 'workflow',
      entityId: workflows[0].id,
      title: 'Seed Index Workflow',
      content: 'Exemplo de texto de índice de busca.',
      tags: ['seed', 'workflow'],
    },
  });
  for (const w of workflows) {
    await prisma.searchIndex.create({
      data: {
        id: uuid(),
        entityType: 'workflow',
        entityId: w.id,
        title: 'Workflow seeded',
        content: 'Index gerado pelo seed para busca rápida.',
        tags: ['workflow', 'auto-index', 'seed'],
      },
    });
  }

  // WORKFLOW EXECUTIONS + STEPS
  for (let i = 0; i < Math.min(workflows.length, 2); i++) {
    const exec = await prisma.workflow_executions.create({
      data: {
        id: uuid(),
        status: 'IN_PROGRESS',
        input: { seed: true, idx: i },
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        workflowId: workflows[i].id,
      },
    });

    await prisma.workflow_execution_steps.create({
      data: {
        id: uuid(),
        name: 'Preparar',
        status: 'COMPLETED',
        input: { from: 'seed' },
        output: { ok: true },
        startedAt: new Date(),
        completedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        executionId: exec.id,
      },
    });
    await prisma.workflow_execution_steps.create({
      data: {
        id: uuid(),
        name: 'Executar',
        status: 'IN_PROGRESS',
        input: { from: 'seed' },
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        executionId: exec.id,
      },
    });
  }

  console.log('🎉 Seed completo! Usuários, workflows, IA, análises e buscas populados.');
}

main()
  .catch(console.error)
  .finally(async () => prisma.$disconnect());
