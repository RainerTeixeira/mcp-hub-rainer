/**
 * @fileoverview DTO para indexação de conteúdo
 * @description Este arquivo define o Data Transfer Object para indexação de conteúdo,
 * incluindo validações e transformações necessárias.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO para indexação de conteúdo
 * @class IndexContentDto
 * @description Define a estrutura de dados necessária para indexar conteúdo no sistema de busca,
 * incluindo validações de entrada e transformações de dados.
 * @example
 * const indexContentDto = new IndexContentDto();
 * indexContentDto.entityType = 'WORKFLOW';
 * indexContentDto.entityId = '123';
 * indexContentDto.title = 'Título';
 * indexContentDto.content = 'Conteúdo para indexar';
 */
export class IndexContentDto {
  /**
   * Tipo da entidade
   * @type {string}
   * @description Tipo da entidade que está sendo indexada (ex: WORKFLOW, USER, etc.)
   * @example 'WORKFLOW'
   */
  @ApiProperty({ example: 'WORKFLOW' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  entityType!: string;

  /**
   * ID da entidade
   * @type {string}
   * @description Identificador único da entidade que está sendo indexada
   * @example '123'
   */
  @ApiProperty({ example: '123' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  entityId!: string;

  /**
   * Título do conteúdo
   * @type {string}
   * @description Título ou nome do conteúdo a ser indexado
   * @example 'Título'
   */
  @ApiProperty({ example: 'Título' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title!: string;

  /**
   * Conteúdo a ser indexado
   * @type {string}
   * @description Texto completo do conteúdo que será indexado para busca
   * @example 'Conteúdo para indexar'
   */
  @ApiProperty({ example: 'Conteúdo para indexar' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  content!: string;
}
