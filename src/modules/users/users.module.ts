/**
 * @fileoverview Módulo de usuários
 * @description Este arquivo define o módulo responsável pelo gerenciamento de usuários,
 * incluindo controladores, serviços e exportações relacionadas.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { UsersController } from './infrastructure/controllers/users.controller';
import { UsersService } from './application/services/users.service';

/**
 * Módulo responsável pelo gerenciamento de usuários
 * @class UsersModule
 * @description Configura e organiza todos os componentes relacionados ao gerenciamento
 * de usuários, incluindo controladores, serviços e suas dependências.
 * Exporta o UsersService para uso em outros módulos.
 * @example
 * // Importar em outro módulo
 * @Module({
 *   imports: [UsersModule],
 * })
 * export class OtherModule {}
 */
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
