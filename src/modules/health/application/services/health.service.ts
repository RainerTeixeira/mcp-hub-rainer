/**
 * @fileoverview Serviço de verificação de saúde do sistema
 * @description Este arquivo define o serviço responsável por verificar
 * o status de saúde da aplicação e suas dependências.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';

/**
 * Serviço responsável por verificações de saúde do sistema
 * @class HealthService
 * @description Gerencia verificações de status da aplicação,
 * incluindo conectividade com banco de dados e outros serviços.
 * @example
 * // Injetar o serviço
 * constructor(private healthService: HealthService) {}
 *
 * // Verificar saúde do sistema
 * const status = await this.healthService.check();
 */
@Injectable()
export class HealthService {
  /**
   * Construtor do HealthService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Verifica a conectividade com o banco de dados
   * @async
   * @method checkDatabase
   * @description Testa a conexão com o banco de dados executando uma query simples.
   * @returns {Promise<boolean>} True se conectado, false caso contrário
   * @example
   * const isConnected = await this.healthService.checkDatabase();
   */
  async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Verifica o status geral de saúde do sistema
   * @async
   * @method check
   * @description Executa verificações completas de saúde e retorna um relatório de status.
   * @returns {Promise<Object>} Objeto com status geral, timestamp e status do banco
   * @example
   * const healthStatus = await this.healthService.check();
   * // Retorna: { status: 'up', timestamp: '2024-01-01T00:00:00.000Z', database: 'connected' }
   */
  async check() {
    const dbStatus = await this.checkDatabase();

    return {
      status: dbStatus ? 'up' : 'down',
      timestamp: new Date().toISOString(),
      database: dbStatus ? 'connected' : 'disconnected',
    };
  }
}
