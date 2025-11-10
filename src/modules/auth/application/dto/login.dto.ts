/**
 * @fileoverview DTO para dados de login
 * @description Este arquivo define o Data Transfer Object usado para
 * validação e transferência de dados de login de usuários.
 * @author Rainer
 * @version 1.0.0
 */

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO para dados de login de usuário
 * @class LoginDto
 * @description Define a estrutura e validações para dados de login,
 * incluindo email e senha com transformações automáticas.
 * Aplica validações de formato de email e comprimento mínimo de senha.
 * @example
 * const loginData: LoginDto = {
 *   email: "user@example.com",
 *   password: "password123"
 * };
 */
export class LoginDto {
  /**
   * Email do usuário para login
   * @type {string}
   * @description Email válido do usuário, automaticamente convertido para lowercase
   * e com espaços removidos. Deve seguir formato de email válido.
   * @example "admin@rainersmcp.com"
   */
  @ApiProperty({ example: 'admin@rainersmcp.com' })
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email!: string;

  /**
   * Senha do usuário para login
   * @type {string}
   * @description Senha do usuário com mínimo de 6 caracteres.
   * Espaços são automaticamente removidos das extremidades.
   * @example "admin123"
   */
  @ApiProperty({ example: 'admin123' })
  @IsString()
  @MinLength(6)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  password!: string;
}
