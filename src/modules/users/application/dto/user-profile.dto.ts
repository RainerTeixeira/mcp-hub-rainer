/**
 * @fileoverview DTO para perfil de usuário
 * @description Este arquivo define o Data Transfer Object usado para
 * retornar dados de perfil de usuário.
 * @author Rainer
 * @version 1.0.0
 */

import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para perfil de usuário
 * @class UserProfileDto
 * @description Define a estrutura de resposta para dados de perfil de usuário,
 * incluindo mensagem de status e timestamp da operação.
 * Usado pelos endpoints de usuário para retornar informações de perfil.
 * @example
 * const userProfile: UserProfileDto = {
 *   message: "Perfil obtido com sucesso",
 *   timestamp: "2024-01-01T00:00:00.000Z"
 * };
 */
export class UserProfileDto {
  /**
   * Mensagem de status da operação
   * @type {string}
   * @description Mensagem informativa sobre o resultado da operação.
   * Geralmente indica sucesso ou status da consulta de perfil.
   * @example "Perfil obtido com sucesso"
   */
  @ApiProperty()
  message!: string;

  /**
   * Timestamp da operação
   * @type {string}
   * @description Data e hora em que a operação foi realizada.
   * Formato ISO 8601 para padronização internacional.
   * @example "2024-01-01T00:00:00.000Z"
   */
  @ApiProperty()
  timestamp!: string;
}
