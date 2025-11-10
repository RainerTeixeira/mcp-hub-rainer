import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp } from '../../helpers/test-app';

describe('SearchController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/search', () => {
    it('deve buscar sem filtro de tipo', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/search')
        .send({
          query: 'test',
        })
        .expect(200);

      expect(response.body).toHaveProperty('query', 'test');
      expect(response.body).toHaveProperty('results');
      expect(response.body).toHaveProperty('total');
    });

    it('deve buscar por tipo USER', () => {
      return request(app.getHttpServer())
        .post('/api/search')
        .send({
          query: 'user',
          type: 'USER',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.results).toHaveProperty('users');
          expect(Array.isArray(res.body.results.users)).toBe(true);
        });
    });

    it('deve buscar por tipo WORKFLOW', () => {
      return request(app.getHttpServer())
        .post('/api/search')
        .send({
          query: 'workflow',
          type: 'WORKFLOW',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.results).toHaveProperty('workflows');
          expect(Array.isArray(res.body.results.workflows)).toBe(true);
        });
    });

    it('deve buscar com query vazia', () => {
      return request(app.getHttpServer())
        .post('/api/search')
        .send({
          query: '',
        })
        .expect(200);
    });
  });

  describe('POST /api/search/index', () => {
    it('deve indexar novo conteúdo', () => {
      return request(app.getHttpServer())
        .post('/api/search/index')
        .send({
          entityType: 'WORKFLOW',
          entityId: '123',
          title: 'Test Index',
          content: 'Conteúdo para indexar',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.index).toHaveProperty('id');
          expect(res.body.index).toHaveProperty('title', 'Test Index');
          expect(res.body.index).toHaveProperty('content', 'Conteúdo para indexar');
        });
    });
  });

  describe('GET /api/search/history', () => {
    it('deve retornar histórico de buscas', () => {
      return request(app.getHttpServer())
        .get('/api/search/history')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('history');
          expect(Array.isArray(res.body.history)).toBe(true);
        });
    });
  });
});
