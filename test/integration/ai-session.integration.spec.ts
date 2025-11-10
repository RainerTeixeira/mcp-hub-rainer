import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { TestModule } from '../test.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { AIServiceProvider } from '@prisma/client';

describe('AI Session Integration Tests', () => {
  let app: NestFastifyApplication;
  let prismaService: PrismaService;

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
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await prismaService.$disconnect();
    await app.close();
  });

  beforeEach(async () => {
    // Limpar dados de teste
    await prismaService.ai_sessions.deleteMany();
  });

  describe('POST /ai/sessions', () => {
    it('deve criar uma nova sessão de IA', () => {
      return request(app.getHttpServer())
        .post('/ai/sessions')
        .send({
          name: 'Test Session',
          description: 'Sessão para testes de integração',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
          temperature: 0.7,
          maxTokens: 4096,
          systemPrompt: 'Você é um assistente útil',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('Test Session');
          expect(res.body.provider).toBe(AIServiceProvider.OPENAI);
        });
    });

    it('deve retornar erro ao criar sessão com dados inválidos', () => {
      return request(app.getHttpServer())
        .post('/ai/sessions')
        .send({
          name: '',
          provider: 'INVALID',
        })
        .expect(400);
    });
  });

  describe('GET /ai/sessions', () => {
    it('deve listar todas as sessões de IA', async () => {
      // Criar sessão de teste
      await prismaService.ai_sessions.create({
        data: {
          id: 'test-session-id',
          name: 'Test Session',
          description: 'Sessão de teste',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
          temperature: 0.5,
          maxTokens: 2048,
          systemPrompt: 'Você é um assistente útil',
          isActive: true,
          updatedAt: new Date(),
        },
      });

      return request(app.getHttpServer())
        .get('/ai/sessions')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('name');
        });
    });
  });

  describe('GET /ai/sessions/:id', () => {
    it('deve retornar uma sessão específica', async () => {
      const session = await prismaService.ai_sessions.create({
        data: {
          id: 'specific-session',
          name: 'Specific Session',
          description: 'Sessão específica',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
          temperature: 0.5,
          maxTokens: 2048,
          systemPrompt: 'Você é um assistente útil',
          isActive: true,
          updatedAt: new Date(),
        },
      });

      return request(app.getHttpServer())
        .get(`/ai/sessions/${session.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(session.id);
          expect(res.body.name).toBe(session.name);
        });
    });

    it('deve retornar 404 para sessão inexistente', () => {
      return request(app.getHttpServer()).get('/ai/sessions/non-existent-id').expect(404);
    });
  });

  describe('PUT /ai/sessions/:id', () => {
    it('deve atualizar uma sessão existente', async () => {
      const session = await prismaService.ai_sessions.create({
        data: {
          id: 'update-session',
          name: 'Original Session',
          description: 'Sessão original',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
          isActive: true,
          updatedAt: new Date(),
        },
      });

      return request(app.getHttpServer())
        .put(`/ai/sessions/${session.id}`)
        .send({
          name: 'Updated Session',
          description: 'Sessão atualizada',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('Updated Session');
          expect(res.body.description).toBe('Sessão atualizada');
        });
    });
  });

  describe('DELETE /ai/sessions/:id', () => {
    it('deve deletar uma sessão existente', async () => {
      const session = await prismaService.ai_sessions.create({
        data: {
          id: 'delete-session',
          name: 'Session to Delete',
          description: 'Será deletada',
          model: 'gpt-4',
          provider: AIServiceProvider.OPENAI,
          isActive: true,
          updatedAt: new Date(),
        },
      });

      await request(app.getHttpServer()).delete(`/ai/sessions/${session.id}`).expect(200);

      // Verificar se foi realmente deletada
      const deletedSession = await prismaService.ai_sessions.findUnique({
        where: { id: session.id },
      });
      expect(deletedSession).toBeNull();
    });
  });
});
