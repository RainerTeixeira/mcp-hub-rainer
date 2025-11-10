/**
 * @fileoverview Módulo de busca
 * @description Este arquivo define o módulo responsável pelos serviços de busca,
 * incluindo controladores, serviços e exportações relacionadas.
 * @author Rainer
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { SearchController } from './infrastructure/controllers/search.controller';
import { SearchService } from './application/services/search.service';

/**
 * Módulo responsável pelos serviços de busca
 * @class SearchModule
 * @description Configura e organiza todos os componentes relacionados aos serviços de busca,
 * incluindo controladores, serviços e suas dependências.
 * Exporta o SearchService para uso em outros módulos.
 * @example
 * // Importar em outro módulo
 * @Module({
 *   imports: [SearchModule],
 * })
 * export class OtherModule {}
 */
@Module({
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
