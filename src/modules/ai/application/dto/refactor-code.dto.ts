/**
 * @fileoverview DTO para refatoração de código
 * @description Este arquivo define o Data Transfer Object para refatoração de código usando IA
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para refatoração de código
 * @class RefactorCodeDto
 * @description Define a estrutura de dados necessária para refatorar código usando IA
 */
export class RefactorCodeDto {
  /**
   * Código a ser refatorado
   * @type {string}
   */
  @ApiProperty({ example: 'function oldCode() { return data.map(x => x.value); }' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  code!: string;

  /**
   * Objetivo da refatoração
   * @type {string}
   */
  @ApiProperty({
    example: 'melhorar performance e otimizar queries',
    description:
      'Objetivo da refatoração (ex: "melhorar performance", "otimizar queries PostgreSQL", "remover código duplicado", "melhorar segurança", "aplicar padrões NestJS")',
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  goal!: string;

  /**
   * Caminho do arquivo (opcional, mas ajuda no contexto)
   * @type {string}
   */
  @ApiProperty({ example: 'src/modules/users/users.service.ts', required: false })
  @IsString()
  @IsOptional()
  filePath?: string;

  /**
   * Linguagem de programação (opcional, inferida do filePath se não fornecido)
   * @type {string}
   */
  @ApiProperty({ example: 'typescript', required: false })
  @IsString()
  @IsOptional()
  language?: string;
}
