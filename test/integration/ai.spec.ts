// test/integration/ai.spec.ts
import {
  setupTestServer,
  cleanupTestServer,
  cleanupTestData,
  createTestUser,
  getAuthToken,
  TEST_TIMEOUT,
} from './setup';
import * as request from 'supertest';
import { httpServer } from './setup';

describe(
  'AI Integration',
  () => {
    let authToken: string;

    beforeAll(async () => {
      await setupTestServer();
    });

    afterAll(async () => {
      await cleanupTestData();
      await cleanupTestServer();
    });

    beforeEach(async () => {
      await cleanupTestData();
      authToken = await getAuthToken();
    });

    describe('POST /api/ai/analyze', () => {
      it('should analyze code and return metrics', async () => {
        const codeData = {
          code: 'function test() { console.log("hello"); }',
          language: 'javascript',
        };

        const response = await request(httpServer)
          .post('/api/ai/analyze')
          .set('Authorization', `Bearer ${authToken}`)
          .send(codeData);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('metrics');
        expect(response.body).toHaveProperty('suggestions');
        expect(response.body.metrics).toBeInstanceOf(Array);
        expect(response.body.suggestions).toBeInstanceOf(Array);
      });

      it('should validate required fields', async () => {
        const response = await request(httpServer)
          .post('/api/ai/analyze')
          .set('Authorization', `Bearer ${authToken}`)
          .send({});

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('message');
      });

      it('should handle large code samples', async () => {
        const largeCode = 'function test() {\n'.repeat(1000) + '}'.repeat(1000);

        const response = await request(httpServer)
          .post('/api/ai/analyze')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            code: largeCode,
            language: 'javascript',
          });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('metrics');
      });
    });

    describe('GET /api/ai/metrics', () => {
      beforeEach(async () => {
        // Create some test metrics
        await request(httpServer)
          .post('/api/ai/analyze')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            code: 'function test() { return true; }',
            language: 'javascript',
          });
      });

      it('should return metrics history', async () => {
        const response = await request(httpServer)
          .get('/api/ai/metrics')
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('metrics');
        expect(response.body.metrics).toBeInstanceOf(Array);
        // Pode retornar array vazio se não houver métricas ainda
        expect(Array.isArray(response.body.metrics)).toBe(true);
      });

      it('should return paginated results', async () => {
        // Create more test metrics
        await Promise.all(
          [1, 2, 3].map(() =>
            request(httpServer)
              .post('/api/ai/analyze')
              .set('Authorization', `Bearer ${authToken}`)
              .send({
                code: 'function test() { return true; }',
                language: 'javascript',
              }),
          ),
        );

        const response = await request(httpServer)
          .get('/api/ai/metrics')
          .query({ limit: 2 })
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.metrics).toHaveLength(2);
      });
    });
  },
  TEST_TIMEOUT,
);
