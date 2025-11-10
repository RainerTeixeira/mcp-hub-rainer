/**
 * @fileoverview DTO para resposta de autenticação
 * @description Este arquivo define o Data Transfer Object usado para
 * retornar dados de autenticação após login ou registro bem-sucedido.
 * @author Rainer
 * @version 1.0.0
 */

import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para resposta de autenticação
 * @class AuthResponseDto
 * @description Define a estrutura de resposta para operações de autenticação,
 * incluindo tokens JWT e dados do usuário autenticado.
 * Retornado após login, registro ou renovação de token bem-sucedidos.
 * @example
 * const authResponse: AuthResponseDto = {
 *   accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *   refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *   expiresIn: "24h",
 *   user: {
 *     id: "123",
 *     email: "user@example.com",
 *     name: "User Name",
 *     role: "USER"
 *   }
 * };
 */
export class AuthResponseDto {
  /**
   * Token de acesso JWT
   * @type {string}
   * @description Token JWT usado para autenticação em requisições protegidas.
   * Deve ser incluído no header Authorization como Bearer token.
   * @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   */
  @ApiProperty()
  accessToken!: string;

  /**
   * Token de renovação
   * @type {string}
   * @description Token usado para renovar o accessToken quando este expira.
   * Tem validade maior que o accessToken para manter sessão ativa.
   * @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   */
  @ApiProperty()
  refreshToken!: string;

  /**
   * Tempo de expiração do token
   * @type {string}
   * @description Indica quando o accessToken expira (formato de duração).
   * Usado pelo frontend para saber quando renovar o token.
   * @example "24h"
   */
  @ApiProperty()
  expiresIn!: string;

  /**
   * Dados do usuário autenticado
   * @type {object}
   * @description Informações básicas do usuário que foi autenticado,
   * incluindo ID, email, nome e role para uso na aplicação.
   * @example
   * {
   *   id: "123",
   *   email: "user@example.com",
   *   name: "User Name",
   *   role: "USER"
   * }
   */
  @ApiProperty()
  user!: {
    /** ID único do usuário */
    id: string;
    /** Email do usuário */
    email: string;
    /** Nome do usuário (pode ser null) */
    name: string | null;
    /** Role/função do usuário no sistema */
    role: string;
  };
}
