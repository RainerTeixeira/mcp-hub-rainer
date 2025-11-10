import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { UserRole, WorkflowStatus, WorkflowType, AIServiceProvider } from '@prisma/client';
import { randomUUID } from 'crypto';

export async function clearDatabase(app: INestApplication) {
  const prisma = app.get(PrismaService);

  // Limpa dados em ordem para respeitar constraints
  await prisma.$transaction([
    prisma.workflow_execution_steps.deleteMany(),
    prisma.workflow_executions.deleteMany(),
    prisma.workflowStep.deleteMany(),
    prisma.workflow.deleteMany(),
    prisma.ai_messages.deleteMany(),
    prisma.ai_sessions.deleteMany(),
    prisma.auth_tokens.deleteMany(),
    prisma.user_sessions.deleteMany(),
    prisma.user_preferences.deleteMany(),
    prisma.health_checks.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

export async function seedTestData(app: INestApplication) {
  const prisma = app.get(PrismaService);

  // Usuário de teste
  const testUser = await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: '$2b$10$9YVjAyOqVcQv1ukRPJHdT.A9.I3eHbXOc9L/YpeDaJefHr4aDyBZK', // 'test123'
      name: 'Test User',
      role: 'USER',
    },
  });

  // Workflow de teste
  const testWorkflow = await prisma.workflow.create({
    data: {
      name: 'Test Workflow',
      description: 'Workflow for testing',
      type: WorkflowType.MANUAL,
      userId: testUser.id,
      status: WorkflowStatus.DRAFT,
      steps: {
        create: [
          {
            name: 'Step 1',
            description: 'First test step',
            type: 'manual_task',
            order: 1,
            status: WorkflowStatus.PENDING,
          },
          {
            name: 'Step 2',
            description: 'Second test step',
            type: 'manual_task',
            order: 2,
            status: WorkflowStatus.PENDING,
          },
        ],
      },
    },
    include: {
      steps: true,
    },
  });

  // Sessão AI de teste
  const aiSession = await prisma.ai_sessions.create({
    data: {
      id: randomUUID(),
      model: 'gpt-4',
      provider: AIServiceProvider.OPENAI,
      metadata: {},
      updatedAt: new Date(),
      userId: testUser.id,
      workflowId: testWorkflow.id,
    },
  });

  return {
    testUser,
    testWorkflow,
  };
}
