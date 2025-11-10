/**
 * @fileoverview Módulo de workflows
 * @description Este arquivo define o módulo responsável pelo gerenciamento de workflows,
 * incluindo controladores, serviços e exportações relacionadas.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { WorkflowsController } from './infrastructure/controllers/workflows.controller';
import { WorkflowsService } from './application/services/workflows.service';

/**
 * Módulo responsável pelo gerenciamento de workflows
 * @class WorkflowsModule
 * @description Configura e organiza todos os componentes relacionados ao gerenciamento
 * de workflows, incluindo controladores, serviços e suas dependências.
 * Exporta o WorkflowsService para uso em outros módulos.
 * @example
 * // Importar em outro módulo
 * @Module({
 *   imports: [WorkflowsModule],
 * })
 * export class OtherModule {}
 */
@Module({
  controllers: [WorkflowsController],
  providers: [WorkflowsService],
  exports: [WorkflowsService],
})
export class WorkflowsModule {}
