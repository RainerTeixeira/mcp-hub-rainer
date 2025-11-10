/**
 * @fileoverview Módulo de Inteligência Artificial
 * @description Este arquivo define o módulo responsável pelos serviços de IA,
 * incluindo análise e sessões de IA, controladores e suas dependências.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { AiController } from './infrastructure/controllers/ai.controller';
import { AiAnalysisService } from './application/services/ai-analysis.service';
import { AiSessionService } from './application/services/ai-session.service';
import { FrontendAnalysisService } from './application/services/frontend-analysis.service';

/**
 * Módulo responsável pelos serviços de Inteligência Artificial
 * @class AiModule
 * @description Configura e organiza todos os componentes relacionados aos serviços de IA,
 * incluindo análise de dados, gerenciamento de sessões, controladores e serviços.
 * Exporta os serviços de IA para uso em outros módulos.
 * @example
 * // Importar em outro módulo
 * @Module({
 *   imports: [AiModule],
 * })
 * export class OtherModule {}
 */
@Module({
  controllers: [AiController],
  providers: [AiAnalysisService, AiSessionService, FrontendAnalysisService],
  exports: [AiAnalysisService, AiSessionService, FrontendAnalysisService],
})
export class AiModule {}
