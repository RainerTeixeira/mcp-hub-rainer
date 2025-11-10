import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { TestModule } from '../test.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { AIServiceProvider, UserRole } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';

describe('AI Session Integration Tests', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let authToken: string;
  let testUser: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({
        logger: false,
        bodyLimit: 10 * 1024 * 1024,
        ignoreTrailingSlash: true,
      }),
    );

    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    await app.init();
    await app.getHttpAdapter().getInstance().ready();

    // Limpar e criar dados de teste
    await cleanTestData();
    testUser = await createTestUser();
    authToken = await generateAuthToken(testUser);
  });

  afterAll(async () => {
    await cleanTestData();
    await prismaService.$disconnect();
    await app.close();
  });

  async function cleanTestData() {
    const tables = ['ai_sessions', 'code_analysis', 'users'];
    try {
      await prismaService.$executeRaw`SET session_replication_role = 'replica'`;
      for (const table of tables) {
        await prismaService.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE`);
      }
      await prismaService.$executeRaw`SET session_replication_role = 'origin'`;
    } catch (error) {
      console.error('Error cleaning test data:', error);
    }
  }

  async function createTestUser() {
    return prismaService.user.create({
      data: {
        email: 'ai-test@example.com',
        name: 'AI Test User',
        password: 'test-password',
        role: UserRole.ADMIN,
      },
    });
  }

  async function generateAuthToken(user: any) {
    return jwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
      { secret: process.env.JWT_SECRET || 'test-secret' },
    );
  }

  async function createTestSession() {
    return prismaService.ai_sessions.create({
      data: {
        id: 'test-session-' + Date.now(),
        name: 'Test Session',
        description: 'Test Description',
        model: 'gpt-4',
        provider: AIServiceProvider.OPENAI,
        temperature: 0.5,
        maxTokens: 2048,
        systemPrompt: 'Test System Prompt',
        isActive: true,
        userId: testUser.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  describe('POST /ai/analyze', () => {
    it('deve analisar código corretamente', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai/analyze')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          code: 'function test() { return true; }',
          language: 'javascript',
          userId: testUser.id,
        })
        .expect(201);

      expect(response.body).toHaveProperty('analysis');
      expect(response.body.analysis).toHaveProperty('metrics');
      expect(response.body.analysis).toHaveProperty('suggestions');
    });

    it('deve retornar erro ao analisar código inválido', async () => {
      await request(app.getHttpServer())
        .post('/ai/analyze')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          code: '',
          language: 'invalid',
        })
        .expect(400);
    });
  });

  describe('GET /ai/sessions', () => {
    it('deve retornar uma lista de sessões de IA', async () => {
      // Criar uma sessão de teste
      await createTestSession();

      const response = await request(app.getHttpServer())
        .get('/ai/sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
    });
  });

  describe('GET /ai/sessions/:id', () => {
    it('deve retornar uma sessão específica', async () => {
      const session = await createTestSession();

      const response = await request(app.getHttpServer())
        .get(`/ai/sessions/${session.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', session.id);
      expect(response.body).toHaveProperty('name', session.name);
    });

    it('deve retornar 404 para sessão não encontrada', async () => {
      await request(app.getHttpServer())
        .get('/ai/sessions/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('POST /ai/sessions', () => {
    it('deve criar uma nova sessão de IA', async () => {
      const sessionData = {
        name: 'New Test Session',
        description: 'New Test Description',
        model: 'gpt-4',
        provider: AIServiceProvider.OPENAI,
        temperature: 0.5,
        maxTokens: 2048,
        systemPrompt: 'New Test System Prompt',
        isActive: true,
      };

      const response = await request(app.getHttpServer())
        .post('/ai/sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(sessionData)
        .expect(201);

      expect(response.body).toMatchObject({
        name: sessionData.name,
        description: sessionData.description,
        model: sessionData.model,
        provider: sessionData.provider,
        temperature: sessionData.temperature,
        maxTokens: sessionData.maxTokens,
        systemPrompt: sessionData.systemPrompt,
        isActive: sessionData.isActive,
      });
    });
  });

  describe('PUT /ai/sessions/:id', () => {
    it('deve atualizar uma sessão existente', async () => {
      const session = await createTestSession();

      const updateData = {
        name: 'Updated Session Name',
        description: 'Updated Description',
        temperature: 0.8,
      };

      const response = await request(app.getHttpServer())
        .put(`/ai/sessions/${session.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        id: session.id,
        name: updateData.name,
        description: updateData.description,
        temperature: updateData.temperature,
      });
    });
  });

  describe('DELETE /ai/sessions/:id', () => {
    it('deve excluir uma sessão existente', async () => {
      const session = await createTestSession();

      await request(app.getHttpServer())
        .delete(`/ai/sessions/${session.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verificar se a sessão foi realmente excluída
      await request(app.getHttpServer())
        .get(`/ai/sessions/${session.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
