import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import * as request from 'supertest';
import { TestModule } from '../test.module';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

export class TestAuthHelper {
  private app!: INestApplication;
  private prisma!: PrismaService;
  private jwtService!: JwtService;
  private testUser: any;

  async initialize() {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestModule],
    }).compile();

    this.app = moduleFixture.createNestApplication(
      new FastifyAdapter({
        logger: false,
        bodyLimit: 10 * 1024 * 1024,
        ignoreTrailingSlash: true,
      }),
    );

    this.prisma = moduleFixture.get<PrismaService>(PrismaService);
    this.jwtService = moduleFixture.get<JwtService>(JwtService);

    await this.app.init();
    await this.app.getHttpAdapter().getInstance().ready();

    // Criar usuário de teste
    this.testUser = await this.prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        password: 'test-password',
        role: 'USER',
      },
    });

    return this;
  }

  async getAuthToken(): Promise<string> {
    const payload = {
      sub: this.testUser.id,
      email: this.testUser.email,
      role: this.testUser.role,
    };

    return this.jwtService.sign(payload);
  }

  getTestUser() {
    return this.testUser;
  }

  async cleanup() {
    await this.prisma.user.deleteMany();
    await this.app.close();
  }
}

export const setupTestApp = async () => {
  const authHelper = new TestAuthHelper();
  await authHelper.initialize();
  return authHelper;
};
