/**
 * @fileoverview DTO para resposta de verificação de saúde
 * @description Este arquivo define o Data Transfer Object usado para
 * retornar o status de saúde da aplicação e seus componentes.
 * @author Rainer
 * @version 1.0.0
 */

import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para resposta de verificação de saúde
 * @class HealthResponseDto
 * @description Define a estrutura de resposta para verificações de saúde,
 * incluindo status da aplicação, timestamp e status do banco de dados.
 * Usado pelos endpoints de health check para monitoramento.
 * @example
 * const healthResponse: HealthResponseDto = {
 *   status: "up",
 *   timestamp: "2024-01-01T00:00:00.000Z",
 *   database: "connected"
 * };
 */
export class HealthResponseDto {
  /**
   * Status geral da aplicação
   * @type {string}
   * @description Indica se a aplicação está funcionando corretamente.
   * Valores possíveis: "up", "down", "degraded".
   * @example "up"
   */
  @ApiProperty({ example: 'up' })
  status!: string;

  /**
   * Timestamp da verificação
   * @type {string}
   * @description Data e hora em que a verificação de saúde foi realizada.
   * Formato ISO 8601 para padronização internacional.
   * @example "2024-01-01T00:00:00.000Z"
   */
  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  timestamp!: string;

  /**
   * Status da conexão com banco de dados
   * @type {string}
   * @description Indica se a conexão com o banco está funcionando.
   * Valores possíveis: "connected", "disconnected", "error".
   * @example "connected"
   */
  @ApiProperty({ example: 'connected' })
  database!: string;
}
