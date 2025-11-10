import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TestAppHelper } from '../test-helpers/test-app.helper';
import * as request from 'supertest';

describe('AI Analysis (e2e)', () => {
  let testApp: TestAppHelper;
  let app: INestApplication;
  let authToken: string;
  let testUserId: string;

  beforeAll(async () => {
    testApp = await new TestAppHelper().initialize();
    app = testApp.getApp();

    // Criar um usuário de teste
    const user = await testApp.createTestUser();
    testUserId = user.id;

    // Obter token de autenticação
    authToken = await testApp.getAuthToken(testUserId);
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('POST /ai/analyze', () => {
    it('deve analisar código corretamente', async () => {
      const code = `function hello() {\n  return 'Hello, World!';\n}`;

      const response = await request(app.getHttpServer())
        .post('/ai/analyze')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          code,
          language: 'javascript',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('metrics');
      expect(response.body.metrics).toHaveProperty('lines');
      expect(response.body.metrics).toHaveProperty('complexity');
      expect(response.body).toHaveProperty('suggestions');
      expect(Array.isArray(response.body.suggestions.improvements)).toBe(true);
    });

    it('deve retornar erro ao analisar código vazio', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai/analyze')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          code: '',
          language: 'javascript',
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('não pode estar vazio');
    });

    it('deve retornar erro ao usar linguagem inválida', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai/analyze')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          code: 'function test() {}',
          language: '',
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('não pode estar vazio');
    });
  });

  describe('GET /ai/metrics', () => {
    it('deve retornar métricas de análise', async () => {
      const response = await request(app.getHttpServer())
        .get('/ai/metrics')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalAnalyses');
      expect(response.body).toHaveProperty('languages');
      expect(response.body).toHaveProperty('averageComplexity');
    });
  });
});
