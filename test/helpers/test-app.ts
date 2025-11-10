import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from '../../src/app.module';
import { AllExceptionsFilter } from '../../src/common/filters/http-exception.filter';
import { LoggingInterceptor } from '../../src/common/interceptors/logging.interceptor';
import { PrismaService } from '../../src/common/prisma/prisma.service';

export async function createTestApp(): Promise<NestFastifyApplication> {
  // Garantir variáveis de ambiente necessárias para os testes
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';
  process.env.PORT = process.env.PORT || '5000';
  process.env.API_PREFIX = process.env.API_PREFIX || 'api';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
  process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
  process.env.CORS_CREDENTIALS = process.env.CORS_CREDENTIALS || 'true';
  // Usa o mesmo banco de dados de produção
  process.env.DATABASE_URL =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public';

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter({
      logger: false,
      bodyLimit: 10 * 1024 * 1024,
      ignoreTrailingSlash: true,
    }),
  );

  // Global Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global Exception Filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global structured logging
  app.useGlobalInterceptors(new LoggingInterceptor());

  // API Prefix
  app.setGlobalPrefix('api');

  // Ensure database cleanup
  const prismaService = app.get(PrismaService);
  await prismaService.$connect();

  // Cleanup database before tests
  await prismaService.refreshToken.deleteMany();
  await prismaService.user.deleteMany();

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('MCP Hub API - Test')
    .setDescription('API para testes E2E')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.init();

  return app;
}
