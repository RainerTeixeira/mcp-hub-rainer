// test/integration/setup.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import * as request from 'supertest';

export let app: NestFastifyApplication;
export let prisma: PrismaService;
export let httpServer: any;

export async function setupTestServer() {
  // Configurar variáveis de ambiente para testes
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';
  process.env.PORT = process.env.PORT || '5000';
  process.env.API_PREFIX = process.env.API_PREFIX || 'api';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key-for-integration-tests';
  process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
  process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';
  process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
  process.env.CORS_CREDENTIALS = process.env.CORS_CREDENTIALS || 'true';
  process.env.THROTTLE_TTL = process.env.THROTTLE_TTL || '60000';
  process.env.THROTTLE_LIMIT = process.env.THROTTLE_LIMIT || '100';
  process.env.PERFORMANCE_SLOW_THRESHOLD = process.env.PERFORMANCE_SLOW_THRESHOLD || '1000';
  process.env.COMMAND_TIMEOUT = process.env.COMMAND_TIMEOUT || '60000';
  process.env.AI_METRICS_DEFAULT_LIMIT = process.env.AI_METRICS_DEFAULT_LIMIT || '10';

  // Usa o mesmo banco de dados de produção (PostgreSQL padrão na porta 5432)
  // IMPORTANTE: Os testes vão limpar e criar dados no banco de produção
  process.env.DATABASE_URL =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public';

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = moduleFixture.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter({ logger: false, bodyLimit: 10 * 1024 * 1024, ignoreTrailingSlash: true }),
  );

  prisma = moduleFixture.get<PrismaService>(PrismaService);

  // Conectar ao banco e limpar dados para evitar conflitos de runs anteriores
  await prisma.$connect();
  // Algumas bases de teste podem não ter todas as tabelas/migrações aplicadas.
  // Fazer deleteMany em cada modelo de forma resiliente (ignorar se a tabela não existir).
  const safeDelete = async (fn: () => Promise<any>) => {
    try {
      await fn();
    } catch (err) {
      // Falhas esperadas quando a tabela não existe no ambiente de teste.
      // Log reduzido para não poluir saída de testes, mas útil para debugging local.
      // eslint-disable-next-line no-console
      console.debug('setupTestServer: safeDelete error (ignored):', err?.message || err);
    }
  };

  await safeDelete(() => prisma.metric.deleteMany());
  await safeDelete(() => prisma.codeAnalysis.deleteMany());
  await safeDelete(() => prisma.ai_sessions.deleteMany());
  await safeDelete(() => prisma.workflow.deleteMany());
  await safeDelete(() => prisma.user.deleteMany());

  // Configurar middlewares e pipes da mesma forma que main.ts
  app.setGlobalPrefix('api');

  await app.init();
  // Garantir que o Fastify esteja pronto (resolve hooks/plugins pendentes).
  await app.getHttpAdapter().getInstance().ready();
  httpServer = app.getHttpServer();
}

export async function cleanupTestServer() {
  await prisma.$disconnect();
  await app.close();
}

// Helper functions
export async function createTestUser() {
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: '$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6xNekdHgTGmrpHEfIoxm', // "password"
      name: 'Test User',
      role: 'USER',
      emailVerified: true,
      isActive: true,
    },
  });
  console.debug(
    'Test user created:',
    user.email,
    'Password hash:',
    user.password?.substring(0, 20) + '...',
  );
  return user;
}

export async function createTestWorkflow(userId: string) {
  return await prisma.workflow.create({
    data: {
      name: 'Test Workflow',
      description: 'Test workflow description',
      type: 'MANUAL',
      status: 'PENDING',
      priority: 1,
      userId,
      steps: {
        create: [
          {
            name: 'Step 1',
            description: 'First step',
            type: 'TEST',
            order: 1,
          },
        ],
      },
    },
    include: {
      steps: true,
    },
  });
}

export async function cleanupTestData() {
  await prisma.metric.deleteMany();
  await prisma.codeAnalysis.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
}

export async function getAuthToken(
  email: string = 'test@example.com',
  password: string = 'password',
) {
  try {
    // Tentar registrar usuário
    let response = await request(httpServer)
      .post('/api/auth/register')
      .send({ email, password, name: 'Test User' });

    console.debug('Register response:', response.status, response.body);

    // Se falhar porque já existe, fazer login
    if (response.status === 409) {
      // Tentar login com as credenciais fornecidas
      let loginResp = await request(httpServer).post('/api/auth/login').send({ email, password });
      console.debug('Login response:', loginResp.status, loginResp.body);

      // Se o login falhar (ex.: repositório sem password), registrar um usuário novo único
      if (loginResp.status !== 200) {
        const uniqueEmail = `test+${Date.now()}@example.com`;
        response = await request(httpServer)
          .post('/api/auth/register')
          .send({ email: uniqueEmail, password, name: 'Test User' });
      } else {
        response = loginResp;
      }
    }

    const token = response.body?.accessToken || response.body?.access_token;
    console.debug(
      'Auth token generated:',
      token ? 'SUCCESS' : 'FAILED',
      'Status:',
      response.status,
    );
    return token;
  } catch (error) {
    console.error('Erro ao obter token:', error);
    return null;
  }
}

// Retorna token e userId alinhados (útil quando o fluxo de fallback cria e autentica usuário novo)
export async function getAuthContext(password: string = 'password') {
  // tentar com email padrão; se cair no fallback, retornaremos o userId do response
  let email = 'test@example.com';
  let response = await request(httpServer)
    .post('/api/auth/register')
    .send({ email, password, name: 'Test User' });

  if (response.status === 409) {
    const loginResp = await request(httpServer).post('/api/auth/login').send({ email, password });

    if (loginResp.status === 200) {
      return {
        token: loginResp.body?.accessToken || loginResp.body?.access_token,
        userId: loginResp.body?.user?.id,
        email,
      };
    }

    // Registrar usuário novo único
    email = `test+${Date.now()}@example.com`;
    response = await request(httpServer)
      .post('/api/auth/register')
      .send({ email, password, name: 'Test User' });
  }

  return {
    token: response.body?.accessToken || response.body?.access_token,
    userId: response.body?.user?.id,
    email,
  };
}

export const TEST_TIMEOUT = 30000; // 30 seconds
