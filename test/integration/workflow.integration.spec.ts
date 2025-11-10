import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { TestModule } from '../test.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { WorkflowType, WorkflowStatus, UserRole } from '@prisma/client';

describe('Workflow Integration Tests', () => {
  jest.setTimeout(60000); // 60 seconds
  let app: NestFastifyApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({
        logger: false,
        bodyLimit: 10 * 1024 * 1024, // 10MB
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
    // Limpar dados do teste anterior
    await prismaService.workflow.deleteMany();
    await prismaService.user.deleteMany();
  });

  afterEach(async () => {
    await prismaService.user.deleteMany();
  });

  describe('POST /workflows', () => {
    it('deve criar um novo workflow', async () => {
      let user;
      // Criar usuário de teste
      user = await prismaService.user.create({
        data: {
          email: 'workflow@test.com',
          name: 'Workflow Test User',
          password: 'test-password',
          role: UserRole.USER,
        },
      });
      return request(app.getHttpServer())
        .post('/workflows')
        .set('Content-Type', 'application/json')
        .send({
          name: 'Teste Workflow',
          description: 'Workflow para testes de integração',
          type: WorkflowType.AUTOMATED,
          status: WorkflowStatus.PENDING,
          userId: user.id,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('Teste Workflow');
        });
    });

    it('deve retornar erro ao criar workflow com dados inválidos', () => {
      return request(app.getHttpServer())
        .post('/workflows')
        .send({
          name: '',
          description: 'Descrição inválida',
          type: WorkflowType.AUTOMATED,
        })
        .expect(400);
    });
  });

  describe('GET /workflows', () => {
    it('deve listar todos os workflows', async () => {
      // Criar usuário de teste
      const user = await prismaService.user.create({
        data: {
          email: 'workflow-list@test.com',
          name: 'Workflow List User',
          password: 'test-password',
          role: UserRole.USER,
        },
      });

      // Criar workflow de teste
      await prismaService.workflow.create({
        data: {
          name: 'Workflow Teste',
          description: 'Descrição teste',
          type: WorkflowType.AUTOMATED,
          status: WorkflowStatus.PENDING,
          userId: user.id,
        },
      });

      return request(app.getHttpServer())
        .get('/workflows')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('name');
        });
    });
  });

  describe('GET /workflows/:id', () => {
    it('deve retornar um workflow específico', async () => {
      // Criar usuário de teste
      const user = await prismaService.user.create({
        data: {
          email: 'workflow-get@test.com',
          name: 'Workflow Get User',
          password: 'test-password',
          role: UserRole.USER,
        },
      });

      const workflow = await prismaService.workflow.create({
        data: {
          name: 'Workflow Específico',
          description: 'Descrição específica',
          type: WorkflowType.AUTOMATED,
          status: WorkflowStatus.PENDING,
          userId: user.id,
        },
      });

      return request(app.getHttpServer())
        .get(`/workflows/${workflow.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(workflow.id);
          expect(res.body.name).toBe(workflow.name);
        });
    });

    it('deve retornar 404 para workflow inexistente', () => {
      return request(app.getHttpServer()).get('/workflows/999999').expect(404);
    });
  });

  describe('PUT /workflows/:id', () => {
    it('deve atualizar um workflow existente', async () => {
      // Criar usuário de teste
      const user = await prismaService.user.create({
        data: {
          email: 'workflow-update@test.com',
          name: 'Workflow Update User',
          password: 'test-password',
          role: UserRole.USER,
        },
      });

      const workflow = await prismaService.workflow.create({
        data: {
          name: 'Workflow Original',
          description: 'Descrição original',
          type: WorkflowType.AUTOMATED,
          status: WorkflowStatus.PENDING,
          userId: user.id,
        },
      });

      return request(app.getHttpServer())
        .patch(`/workflows/${workflow.id}`)
        .send({
          name: 'Workflow Atualizado',
          description: 'Descrição atualizada',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('Workflow Atualizado');
          expect(res.body.description).toBe('Descrição atualizada');
        });
    });
  });

  describe('DELETE /workflows/:id', () => {
    it('deve deletar um workflow existente', async () => {
      // Criar usuário de teste
      const user = await prismaService.user.create({
        data: {
          email: 'workflow-delete@test.com',
          name: 'Workflow Delete User',
          password: 'test-password',
          role: UserRole.USER,
        },
      });

      const workflow = await prismaService.workflow.create({
        data: {
          name: 'Workflow para Deletar',
          description: 'Será deletado',
          type: WorkflowType.AUTOMATED,
          status: WorkflowStatus.PENDING,
          userId: user.id,
        },
      });

      await request(app.getHttpServer()).delete(`/workflows/${workflow.id}`).expect(200);

      // Verificar se foi realmente deletado
      const deletedWorkflow = await prismaService.workflow.findUnique({
        where: { id: workflow.id },
      });
      expect(deletedWorkflow).toBeNull();
    });
  });
});
