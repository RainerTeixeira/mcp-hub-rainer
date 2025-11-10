import { INestApplication } from '@nestjs/common';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { createTestApp } from './helpers/test-app';

describe('App (e2e)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Check', () => {
    it('/api/health (GET) deve retornar status da aplicação', () => {
      return request(app.getHttpServer())
        .get('/api/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('timestamp');
          expect(res.body).toHaveProperty('database');
        });
    });
  });

  describe('API Documentation', () => {
    it('/api/docs (GET) deve servir documentação Swagger', () => {
      return request(app.getHttpServer()).get('/api/docs').expect(200);
    });
  });

  describe('Global Prefix', () => {
    it('deve responder em /api/*', () => {
      return request(app.getHttpServer()).get('/api/health').expect(200);
    });

    it('não deve responder em rotas sem /api', () => {
      return request(app.getHttpServer()).get('/health').expect(404);
    });
  });
});
