/**
 * @fileoverview DTO para análise de código
 * @description Este arquivo define o Data Transfer Object para análise de código usando IA,
 * incluindo validações e transformações necessárias.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para análise de código
 * @class AnalyzeCodeDto
 * @description Define a estrutura de dados necessária para analisar código usando IA,
 * incluindo validações de entrada e transformações de dados.
 * @example
 * const analyzeCodeDto = new AnalyzeCodeDto();
 * analyzeCodeDto.code = 'function hello() { return "world"; }';
 * analyzeCodeDto.language = 'javascript';
 */
export class AnalyzeCodeDto {
  /**
   * Código a ser analisado
   * @type {string}
   * @description Código fonte que será analisado pela IA
   * @example 'function hello() { return "world"; }'
   */
  @ApiProperty({ example: 'function hello() { return "world"; }' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  code!: string;

  /**
   * Linguagem de programação
   * @type {string}
   * @description Linguagem de programação do código a ser analisado
   * @example 'javascript'
   */
  @ApiProperty({ example: 'javascript' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  language!: string;

  /**
   * Caminho do arquivo (opcional, mas ajuda no contexto)
   * @type {string}
   */
  @ApiProperty({ example: 'src/modules/users/users.service.ts', required: false })
  @IsString()
  @IsOptional()
  filePath?: string;

  /**
   * Foco da análise (opcional)
   * @type {string}
   */
  @ApiProperty({
    example: 'security',
    enum: ['security', 'performance', 'architecture', 'best-practices', 'all'],
    required: false,
    default: 'all',
    description: 'Foco da análise: security, performance, architecture, best-practices, all',
  })
  @IsString()
  @IsOptional()
  focus?: string;
}
