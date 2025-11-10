/**
 * @fileoverview DTO para dados de registro
 * @description Este arquivo define o Data Transfer Object usado para
 * validação e transferência de dados de registro de novos usuários.
 * @author Rainer
 * @version 1.0.0
 */

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO para dados de registro de novo usuário
 * @class RegisterDto
 * @description Define a estrutura e validações para dados de registro,
 * incluindo email, nome e senha com transformações automáticas.
 * Aplica validações de formato de email, comprimento mínimo de senha
 * e formatação de nome.
 * @example
 * const registerData: RegisterDto = {
 *   email: "newuser@example.com",
 *   name: "Nome do Usuário",
 *   password: "password123"
 * };
 */
export class RegisterDto {
  /**
   * Email do novo usuário
   * @type {string}
   * @description Email válido do usuário, automaticamente convertido para lowercase
   * e com espaços removidos. Deve seguir formato de email válido e ser único no sistema.
   * @example "novo@email.com"
   */
  @ApiProperty({ example: 'novo@email.com' })
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email!: string;

  /**
   * Nome completo do usuário
   * @type {string}
   * @description Nome do usuário com espaços das extremidades removidos automaticamente.
   * Campo obrigatório para identificação do usuário no sistema.
   * @example "Nome do Usuário"
   */
  @ApiProperty({ example: 'Nome do Usuário' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name!: string;

  /**
   * Senha do novo usuário
   * @type {string}
   * @description Senha com mínimo de 6 caracteres para segurança.
   * Espaços são automaticamente removidos das extremidades.
   * @example "senha123456"
   */
  @ApiProperty({ example: 'senha123456' })
  @IsString()
  @MinLength(6)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  password!: string;
}
