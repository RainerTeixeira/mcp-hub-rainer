import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const entries = await Promise.all([
    prisma.user.count().then((n) => ['User', n] as const),
    prisma.refreshToken.count().then((n) => ['RefreshToken', n] as const),
    prisma.workflow.count().then((n) => ['Workflow', n] as const),
    prisma.workflowStep.count().then((n) => ['WorkflowStep', n] as const),
    prisma.ai_sessions.count().then((n) => ['ai_sessions', n] as const),
    prisma.ai_messages.count().then((n) => ['ai_messages', n] as const),
    prisma.auth_tokens.count().then((n) => ['auth_tokens', n] as const),
    prisma.health_checks.count().then((n) => ['health_checks', n] as const),
    prisma.system_metrics.count().then((n) => ['system_metrics', n] as const),
    prisma.user_preferences.count().then((n) => ['user_preferences', n] as const),
    prisma.user_sessions.count().then((n) => ['user_sessions', n] as const),
    prisma.workflow_executions.count().then((n) => ['workflow_executions', n] as const),
    prisma.workflow_execution_steps.count().then((n) => ['workflow_execution_steps', n] as const),
    prisma.codeAnalysis.count().then((n) => ['CodeAnalysis', n] as const),
    prisma.metric.count().then((n) => ['Metric', n] as const),
    prisma.searchIndex.count().then((n) => ['SearchIndex', n] as const),
    prisma.searchHistory.count().then((n) => ['SearchHistory', n] as const),
  ]);

  console.log('=== DB COUNTS ===');
  for (const [name, n] of entries) {
    console.log(`${name}: ${n}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
