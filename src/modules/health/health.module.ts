/**
 * @fileoverview Módulo de saúde da aplicação
 * @description Este arquivo define o módulo responsável pelo monitoramento de saúde,
 * incluindo controladores, serviços e exportações relacionadas.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { HealthController } from './infrastructure/controllers/health.controller';
import { HealthService } from './application/services/health.service';

/**
 * Módulo responsável pelo monitoramento de saúde da aplicação
 * @class HealthModule
 * @description Configura e organiza todos os componentes relacionados ao monitoramento
 * de saúde da aplicação, incluindo controladores, serviços e suas dependências.
 * Exporta o HealthService para uso em outros módulos.
 * @example
 * // Importar em outro módulo
 * @Module({
 *   imports: [HealthModule],
 * })
 * export class OtherModule {}
 */
@Module({
  controllers: [HealthController],
  providers: [HealthService],
  exports: [HealthService],
})
export class HealthModule {}
