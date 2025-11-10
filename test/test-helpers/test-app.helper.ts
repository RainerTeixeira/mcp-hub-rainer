import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { TestModule } from '../test.module';
import { UserRole } from '@prisma/client';

export class TestAppHelper {
  private app!: INestApplication;
  private prisma!: PrismaService;
  private jwtService!: JwtService;
  private testUsers: Record<string, any> = {};

  async initialize() {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestModule],
    }).compile();

    this.app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({
        logger: false,
        bodyLimit: 10 * 1024 * 1024, // 10MB
        ignoreTrailingSlash: true,
      }),
    );

    this.prisma = moduleFixture.get<PrismaService>(PrismaService);
    this.jwtService = moduleFixture.get<JwtService>(JwtService);

    await this.app.init();
    await this.app.getHttpAdapter().getInstance().ready();

    // Limpar dados de teste existentes
    await this.cleanDatabase();

    return this;
  }

  getApp() {
    return this.app;
  }

  getPrisma() {
    return this.prisma;
  }

  async createTestUser(role: UserRole = UserRole.USER, userData: Partial<any> = {}) {
    const email = userData.email || `test-${Date.now()}@example.com`;
    const user = await this.prisma.user.create({
      data: {
        email,
        name: userData.name || 'Test User',
        password: userData.password || 'test-password',
        role: userData.role || role,
        ...userData,
      },
    });

    this.testUsers[email] = user;
    return user;
  }

  async getAuthToken(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  async cleanDatabase() {
    const tables = ['ai_sessions', 'code_analysis', 'workflow_steps', 'workflows', 'users'];

    // Desativar restrições de chave estrangeira temporariamente
    await this.prisma.$executeRaw`PRAGMA foreign_keys = OFF;`;

    // Limpar tabelas
    for (const table of tables) {
      try {
        await this.prisma.$executeRawUnsafe(`DELETE FROM ${table};`);
      } catch (error) {
        console.warn(
          `Failed to clean table ${table}:`,
          error instanceof Error ? error.message : String(error),
        );
      }
    }

    // Reativar restrições de chave estrangeira
    await this.prisma.$executeRaw`PRAGMA foreign_keys = ON;`;
  }

  async close() {
    await this.cleanDatabase();
    await this.app.close();
    await this.prisma.$disconnect();
  }
}

export const setupTestApp = async () => {
  const testApp = new TestAppHelper();
  await testApp.initialize();
  return testApp;
};
