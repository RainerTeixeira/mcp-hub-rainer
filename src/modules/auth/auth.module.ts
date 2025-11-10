/**
 * @fileoverview Módulo de autenticação e autorização
 * @description Este arquivo define o módulo responsável por toda a funcionalidade
 * de autenticação da aplicação, incluindo login, registro e validação JWT.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './infrastructure/controllers/auth.controller';
import { AuthService } from './application/services/auth.service';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { UserRepository } from './infrastructure/repositories/user.repository';
import { AuthJwtService } from './infrastructure/services/jwt.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * Módulo que gerencia autenticação e autorização de usuários
 * @class AuthModule
 * @description Configura estratégias de autenticação, guardas e serviços relacionados.
 * Responsável por:
 * - Configurar JWT com secret e tempo de expiração
 * - Registrar controladores de autenticação
 * - Configurar casos de uso de login e registro
 * - Definir repositórios e serviços de autenticação
 * - Exportar serviços para uso em outros módulos
 * @example
 * // O módulo é importado automaticamente no AppModule
 * imports: [AuthModule]
 */
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '24h'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LoginUseCase,
    RegisterUseCase,
    AuthJwtService,
    JwtAuthGuard,
    {
      provide: 'UserRepositoryInterface',
      useClass: UserRepository,
    },
    UserRepository,
  ],
  exports: [AuthService, AuthJwtService],
})
export class AuthModule {}
