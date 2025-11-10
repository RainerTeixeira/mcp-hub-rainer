import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp } from '../../helpers/test-app';

describe('WorkflowsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/workflows', () => {
    it('deve criar um novo workflow do tipo APPROVAL', () => {
      return request(app.getHttpServer())
        .post('/api/workflows')
        .send({
          title: 'Aprovar Documento',
          description: 'Workflow de aprovação de documento',
          type: 'APPROVAL',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.workflow).toHaveProperty('id');
          expect(res.body.workflow).toHaveProperty('title', 'Aprovar Documento');
          expect(res.body.workflow).toHaveProperty('type', 'APPROVAL');
          expect(res.body.workflow).toHaveProperty('status', 'PENDING');
        });
    });

    it('deve criar um novo workflow do tipo NOTIFICATION', () => {
      return request(app.getHttpServer())
        .post('/api/workflows')
        .send({
          title: 'Notificar Equipe',
          description: 'Workflow de notificação',
          type: 'NOTIFICATION',
        })
        .expect(201);
    });

    it('deve criar um novo workflow do tipo PROCESS', () => {
      return request(app.getHttpServer())
        .post('/api/workflows')
        .send({
          title: 'Processar Relatório',
          description: 'Workflow de processamento',
          type: 'PROCESS',
        })
        .expect(201);
    });
  });

  describe('GET /api/workflows', () => {
    it('deve listar todos os workflows', () => {
      return request(app.getHttpServer())
        .get('/api/workflows')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('workflows');
          expect(Array.isArray(res.body.workflows)).toBe(true);
        });
    });
  });

  describe('GET /api/workflows/:id', () => {
    let workflowId: string;

    beforeAll(async () => {
      const response = await request(app.getHttpServer()).post('/api/workflows').send({
        title: 'Test Workflow',
        description: 'Test Description',
        type: 'APPROVAL',
      });
      workflowId = response.body.workflow.id;
    });

    it('deve retornar workflow por ID', () => {
      return request(app.getHttpServer())
        .get(`/api/workflows/${workflowId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.workflow).toHaveProperty('id', workflowId);
          expect(res.body.workflow).toHaveProperty('title', 'Test Workflow');
        });
    });

    it('deve retornar erro para ID inexistente', () => {
      return request(app.getHttpServer())
        .get('/api/workflows/00000000-0000-0000-0000-000000000000')
        .expect(500);
    });
  });

  describe('PUT /api/workflows/:id', () => {
    let workflowId: string;

    beforeAll(async () => {
      const response = await request(app.getHttpServer()).post('/api/workflows').send({
        title: 'Workflow para Atualizar',
        description: 'Descrição inicial',
        type: 'APPROVAL',
      });
      workflowId = response.body.workflow.id;
    });

    it('deve atualizar workflow', () => {
      return request(app.getHttpServer())
        .put(`/api/workflows/${workflowId}`)
        .send({
          title: 'Título Atualizado',
          description: 'Descrição Atualizada',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.workflow).toHaveProperty('title', 'Título Atualizado');
        });
    });
  });

  describe('DELETE /api/workflows/:id', () => {
    let workflowId: string;

    beforeAll(async () => {
      const response = await request(app.getHttpServer()).post('/api/workflows').send({
        title: 'Workflow para Deletar',
        description: 'Será deletado',
        type: 'APPROVAL',
      });
      workflowId = response.body.workflow.id;
    });

    it('deve deletar workflow', () => {
      return request(app.getHttpServer())
        .delete(`/api/workflows/${workflowId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
        });
    });
  });
});
