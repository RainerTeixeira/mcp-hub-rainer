/**
 * @fileoverview Controlador de verificação de saúde
 * @description Este arquivo define o controlador responsável por gerenciar
 * verificações de saúde da aplicação, incluindo status do sistema e conectividade.
 * @author Rainer
 * @version 1.0.0
 */

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../../../common/decorators/public.decorator';
import { HealthService } from '../../application/services/health.service';

/**
 * Controlador responsável por verificações de saúde da aplicação
 * @class HealthController
 * @description Fornece endpoints para monitoramento de saúde do sistema,
 * incluindo verificação de conectividade com banco de dados e status geral.
 * Endpoint público que não requer autenticação para facilitar monitoramento.
 * Endpoints disponíveis:
 * - GET /health - Verificação completa de saúde
 * @example
 * // O controlador é registrado automaticamente no HealthModule
 * // e disponibiliza as rotas em /health/*
 */
@Public()
@ApiTags('Health')
@Controller('health')
export class HealthController {
  /**
   * Construtor do controlador de saúde
   * @param {HealthService} healthService - Serviço de verificação de saúde
   * @description Injeta o serviço necessário para verificações de saúde
   */
  constructor(private readonly healthService: HealthService) {}

  /**
   * Realiza verificação completa de saúde da aplicação
   * @method check
   * @description Executa verificações de saúde do sistema, incluindo
   * conectividade com banco de dados e status geral da aplicação.
   * Endpoint público usado para monitoramento e health checks.
   * @returns {Promise<any>} Status de saúde com detalhes do sistema
   * @throws {ServiceUnavailableException} Quando algum serviço está indisponível
   * @example
   * // GET /health
   * // Response: { status: "up", timestamp: "...", database: "connected" }
   */
  @Get()
  @ApiOperation({ summary: 'Health check completo da aplicação' })
  @ApiResponse({ status: 200, description: 'Aplicação está saudável e operacional' })
  @ApiResponse({ status: 503, description: 'Serviço indisponível' })
  async check() {
    return await this.healthService.check();
  }
}
