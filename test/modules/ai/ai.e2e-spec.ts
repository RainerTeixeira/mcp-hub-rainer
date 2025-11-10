import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp } from '../../helpers/test-app';

describe('AiController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/ai/analyze', () => {
    it('deve analisar código JavaScript', () => {
      return request(app.getHttpServer())
        .post('/api/ai/analyze')
        .send({
          code: 'function hello() { return "world"; }',
          language: 'javascript',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('metrics');
          expect(res.body).toHaveProperty('suggestions');
          expect(res.body.metrics).toHaveProperty('lines');
          expect(res.body.metrics).toHaveProperty('complexity');
        });
    });

    it('deve analisar código TypeScript', () => {
      return request(app.getHttpServer())
        .post('/api/ai/analyze')
        .send({
          code: 'interface User { name: string; age: number; }',
          language: 'typescript',
        })
        .expect(201);
    });

    it('deve analisar código Python', () => {
      return request(app.getHttpServer())
        .post('/api/ai/analyze')
        .send({
          code: 'def hello(): return "world"',
          language: 'python',
        })
        .expect(201);
    });

    it('deve calcular métricas de complexidade', () => {
      const complexCode = `
        function complexFunction() {
          for (let i = 0; i < 10; i++) {
            for (let j = 0; j < 10; j++) {
              if (i === j) {
                console.log('match');
              }
            }
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/api/ai/analyze')
        .send({
          code: complexCode,
          language: 'javascript',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.metrics.lines).toBeGreaterThan(5);
        });
    });
  });

  describe('GET /api/ai/metrics', () => {
    it('deve retornar métricas de IA', () => {
      return request(app.getHttpServer())
        .get('/api/ai/metrics')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('metrics');
          expect(Array.isArray(res.body.metrics)).toBe(true);
        });
    });
  });
});
