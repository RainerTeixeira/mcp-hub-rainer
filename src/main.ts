/**
 * @fileoverview Arquivo principal que inicializa a aplicação NestJS com Fastify
 * @description Este arquivo configura e inicializa o servidor da aplicação com todas as configurações necessárias,
 * incluindo CORS, validação global, documentação Swagger, filtros de exceção e interceptadores de logging.
 * @author Rainer
 * @version 1.0.0
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

/**
 * Função de inicialização da aplicação
 * @async
 * @function bootstrap
 * @description Configura e inicializa o servidor da aplicação com todas as configurações necessárias:
 * - Configura o adaptador Fastify com compressão e multipart
 * - Configura CORS baseado em variáveis de ambiente
 * - Aplica validação global com pipes
 * - Configura filtros globais de exceção
 * - Adiciona interceptadores de logging estruturado
 * - Configura documentação Swagger
 * - Inicia o servidor na porta especificada
 * @throws {Error} Pode lançar erro durante a inicialização do servidor ou configuração de plugins
 * @returns {Promise<void>} Não retorna valor, apenas inicializa o servidor
 * @example
 * // A função é chamada automaticamente ao executar o arquivo
 * bootstrap();
 */
async function bootstrap() {
  // Configuração do Fastify com opções otimizadas
  const fastifyAdapter = new FastifyAdapter({
    logger: true,
    ignoreTrailingSlash: true,
    caseSensitive: false,
  });

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, fastifyAdapter);
  const configService = app.get(ConfigService);

  // Registrar plugins do Fastify na instância do app (evita conflitos de versão)
  await app.register((await import('@fastify/compress')).default as any, {
    encodings: ['gzip', 'deflate'],
  });

  // multipart desativado por incompatibilidade de versão do fastify

  // Rate limiting desativado devido a incompatibilidade com Fastify v4

  // CORS Configuration from Environment
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');
  const corsCredentials = configService.get<boolean>('CORS_CREDENTIALS', true);
  await app.register((await import('@fastify/cors')).default as any, {
    origin: corsOrigin === '*' ? true : corsOrigin.split(','),
    credentials: corsCredentials,
  });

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

  // Global structured logging (adds x-request-id header and logs JSON)
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Performance monitoring interceptor
  const { PerformanceInterceptor } = await import('./common/interceptors/performance.interceptor');
  app.useGlobalInterceptors(new PerformanceInterceptor(configService));

  // API Prefix from Environment
  const apiPrefix = configService.get<string>('API_PREFIX', 'api');
  app.setGlobalPrefix(apiPrefix);

  // Swagger Documentation from Environment
  const swaggerTitle = configService.get<string>('SWAGGER_TITLE') || "Rainer's MCP Knowledge Hub";
  const swaggerDescription =
    configService.get<string>('SWAGGER_DESCRIPTION') || 'API for knowledge and workflow management';
  const swaggerVersion = configService.get<string>('SWAGGER_VERSION', '1.0');

  const swaggerConfig = new DocumentBuilder()
    .setTitle(swaggerTitle)
    .setDescription(swaggerDescription)
    .setVersion(swaggerVersion)
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document);

  // Port from Environment (sempre 5000)
  // IMPORTANTE: Backend sempre usa a porta 5000
  const port = configService.get<number>('PORT', 5000);
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Application running at: http://localhost:${port}/${apiPrefix}`);
  console.log(`📚 Documentation: http://localhost:${port}/${apiPrefix}/docs`);
}

bootstrap();
