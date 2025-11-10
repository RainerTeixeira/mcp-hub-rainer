/**
 * @fileoverview Módulo principal da aplicação que organiza todos os outros módulos
 * @description Este arquivo define o módulo raiz da aplicação NestJS, importando e configurando
 * todos os módulos funcionais, configurações globais e provedores de segurança.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { UsersModule } from './modules/users/users.module';
import { AiModule } from './modules/ai/ai.module';
import { WorkflowsModule } from './modules/workflows/workflows.module';
import { SearchModule } from './modules/search/search.module';
import { HealthModule } from './modules/health/health.module';
import { PrismaModule } from './common/prisma/prisma.module';

/**
 * Módulo principal da aplicação
 * @class AppModule
 * @description Módulo raiz que importa e configura todos os outros módulos da aplicação.
 * Responsável por:
 * - Configurar o módulo de configuração global
 * - Importar todos os módulos funcionais (Auth, Users, AI, Workflows, Search, Health)
 * - Configurar o Prisma para acesso ao banco de dados
 * - Definir o guard JWT como guard global para autenticação
 * @example
 * // O módulo é usado automaticamente pelo NestJS como módulo raiz
 * const app = await NestFactory.create(AppModule);
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('THROTTLE_TTL', 60000),
          limit: configService.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    AiModule,
    WorkflowsModule,
    SearchModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
