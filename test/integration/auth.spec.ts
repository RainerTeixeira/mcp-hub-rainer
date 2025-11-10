// test/integration/auth.spec.ts
import { setupTestServer, cleanupTestServer, cleanupTestData, TEST_TIMEOUT } from './setup';
import * as request from 'supertest';
import { httpServer } from './setup';

describe(
  'Auth Integration',
  () => {
    beforeAll(async () => {
      await setupTestServer();
    });

    afterAll(async () => {
      await cleanupTestData();
      await cleanupTestServer();
    });

    beforeEach(async () => {
      await cleanupTestData();
    });

    describe('POST /api/auth/register', () => {
      it('should register a new user', async () => {
        const response = await request(httpServer).post('/api/auth/register').send({
          email: 'newuser@example.com',
          password: 'password123',
          name: 'New User',
        });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
        expect(response.body.user).toHaveProperty('email', 'newuser@example.com');
        expect(response.body.user).toHaveProperty('name', 'New User');
      });

      it('should not register user with existing email', async () => {
        // Primeiro registro
        await request(httpServer).post('/api/auth/register').send({
          email: 'existing@example.com',
          password: 'password123',
          name: 'Existing User',
        });

        // Tentativa de registro duplicado
        const response = await request(httpServer).post('/api/auth/register').send({
          email: 'existing@example.com',
          password: 'password456',
          name: 'Another User',
        });

        // API returns 409 Conflict for duplicate email
        expect(response.status).toBe(409);
        expect(response.body).toHaveProperty('message');
      });
    });

    describe('POST /api/auth/login', () => {
      beforeEach(async () => {
        await request(httpServer).post('/api/auth/register').send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
        });
      });

      it('should login with valid credentials', async () => {
        const response = await request(httpServer).post('/api/auth/login').send({
          email: 'test@example.com',
          password: 'password123',
        });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
        expect(response.body.user).toHaveProperty('email', 'test@example.com');
      });

      it('should not login with invalid password', async () => {
        const response = await request(httpServer).post('/api/auth/login').send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message');
      });
    });

    describe('POST /api/auth/refresh', () => {
      let refreshToken: string;

      beforeEach(async () => {
        const registerResponse = await request(httpServer).post('/api/auth/register').send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
        });

        refreshToken = registerResponse.body.refreshToken;
      });

      it('should refresh token with valid refresh token', async () => {
        const response = await request(httpServer).post('/api/auth/refresh').send({ refreshToken });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
      });

      it('should not refresh with invalid token', async () => {
        const response = await request(httpServer)
          .post('/api/auth/refresh')
          .send({ refreshToken: 'invalid-token' });

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('message');
      });
    });
  },
  TEST_TIMEOUT,
);
