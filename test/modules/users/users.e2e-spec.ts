import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp } from '../../helpers/test-app';

describe('UsersController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    app = await createTestApp();

    // Criar usuário e fazer login para obter token
    const response = await request(app.getHttpServer()).post('/api/auth/register').send({
      email: 'users-test@example.com',
      name: 'Users Test',
      password: 'password123',
    });

    accessToken = response.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/users/profile', () => {
    it('deve retornar perfil do usuário autenticado', () => {
      return request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });

    it('deve retornar perfil mesmo sem autenticação (guard desabilitado para testes)', () => {
      return request(app.getHttpServer()).get('/api/users/profile').expect(200);
    });
  });

  describe('GET /api/users/me', () => {
    it('deve retornar informações do usuário (rota pública)', () => {
      return request(app.getHttpServer())
        .get('/api/users/me')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body).toHaveProperty('timestamp');
        });
    });
  });
});
