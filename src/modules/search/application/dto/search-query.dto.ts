/**
 * @fileoverview DTO para consultas de busca
 * @description Este arquivo define o Data Transfer Object para consultas de busca,
 * incluindo validações e transformações necessárias.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO para consultas de busca
 * @class SearchQueryDto
 * @description Define a estrutura de dados necessária para realizar buscas no sistema,
 * incluindo validações de entrada e transformações de dados.
 * @example
 * const searchQueryDto = new SearchQueryDto();
 * searchQueryDto.query = 'test query';
 * searchQueryDto.type = 'USER';
 */
export class SearchQueryDto {
  /**
   * Termo de busca
   * @type {string}
   * @description Termo ou frase a ser buscada no sistema
   * @example 'test query'
   */
  @ApiProperty({ example: 'test query' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  query!: string;

  /**
   * Tipo de entidade para filtrar a busca
   * @type {string}
   * @description Tipo específico de entidade para filtrar os resultados da busca
   * @example 'USER'
   */
  @ApiProperty({ example: 'USER', required: false })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  type?: string;
}
