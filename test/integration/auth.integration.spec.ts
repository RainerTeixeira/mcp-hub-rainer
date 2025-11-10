import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { TestModule } from '../test.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { AuthJwtService } from '../../src/modules/auth/infrastructure/services/jwt.service';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

describe('Auth Integration Tests', () => {
  jest.setTimeout(60000); // 60 seconds
  let app: NestFastifyApplication;
  let prismaService: PrismaService;
  let authJwtService: AuthJwtService;

  beforeAll(async () => {
    // Define environment variables for tests
    process.env.NODE_ENV = process.env.NODE_ENV || 'test';
    process.env.PORT = process.env.PORT || '5000';
    process.env.API_PREFIX = process.env.API_PREFIX || 'api';
    process.env.JWT_SECRET = 'test-secret-key-2025';
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-2025';
    process.env.JWT_REFRESH_EXPIRES_IN = '7d';
    process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
    process.env.CORS_CREDENTIALS = process.env.CORS_CREDENTIALS || 'true';
    // Usa o mesmo banco de dados de produção
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public';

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
    authJwtService = moduleFixture.get<AuthJwtService>(AuthJwtService);
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await prismaService.$disconnect();
    await app.close();
  });

  beforeEach(async () => {
    // Limpar dados de teste
    await prismaService.user.deleteMany();
  });

  describe('POST /auth/register', () => {
    it('deve registrar um novo usuário', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .set('Content-Type', 'application/json')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Test@123',
          name: 'Test User',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.user).toHaveProperty('id');
          expect(res.body.user.email).toBe('test@example.com');
          expect(res.body.user.name).toBe('Test User');
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
        });
    });

    it('deve retornar erro ao registrar com email já existente', async () => {
      // Criar usuário primeiro
      await prismaService.user.create({
        data: {
          email: 'existing@example.com',
          password: await bcrypt.hash('Existing@123', 10),
          name: 'Existing User',
          role: UserRole.USER,
        },
      });

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          username: 'newuser',
          email: 'existing@example.com',
          password: 'New@123',
          name: 'New User',
        })
        .expect(409);
    });
  });

  describe('POST /auth/login', () => {
    beforeEach(async () => {
      // Criar usuário de teste
      await prismaService.user.create({
        data: {
          email: 'login@test.com',
          password: await bcrypt.hash('Login@123', 10),
          name: 'Login Test',
          role: UserRole.USER,
        },
      });
    });

    it('deve fazer login com credenciais válidas', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'login@test.com',
          password: 'Login@123',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
          expect(res.body.user).toHaveProperty('id');
          expect(res.body.user.email).toBe('login@test.com');
        });
    });

    it('deve retornar erro com credenciais inválidas', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'login@test.com',
          password: 'WrongPassword',
        })
        .expect(401);
    });
  });

  describe('GET /auth/profile', () => {
    let token: string;

    beforeEach(async () => {
      // Criar usuário e gerar token
      const user = await prismaService.user.create({
        data: {
          email: 'profile@test.com',
          password: await bcrypt.hash('Profile@123', 10),
          name: 'Profile Test',
          role: UserRole.USER,
        },
      });

      const tokens = await authJwtService.generateTokens(user);
      token = tokens.accessToken;
    });

    it('deve retornar perfil do usuário autenticado', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.email).toBe('profile@test.com');
          expect(res.body).not.toHaveProperty('password');
        });
    });

    it('deve retornar 401 sem token de autenticação', () => {
      return request(app.getHttpServer()).get('/auth/profile').expect(401);
    });

    it('deve retornar 401 com token inválido', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('POST /auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      // Criar usuário e gerar tokens
      const user = await prismaService.user.create({
        data: {
          email: 'refresh@test.com',
          password: await bcrypt.hash('Refresh@123', 10),
          name: 'Refresh Test',
          role: UserRole.USER,
        },
      });

      const tokens = await authJwtService.generateTokens(user);
      refreshToken = tokens.refreshToken;
    });

    it('deve gerar novo access token com refresh token válido', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body.access_token).toBeTruthy();
        });
    });

    it('deve retornar erro com refresh token inválido', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-refresh-token' })
        .expect(401);
    });
  });
});
