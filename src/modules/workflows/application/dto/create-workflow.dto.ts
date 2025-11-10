/**
 * @fileoverview DTO para criação de workflows
 * @description Este arquivo define o Data Transfer Object para criação de workflows,
 * incluindo validações e transformações necessárias.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO para criação de workflows
 * @class CreateWorkflowDto
 * @description Define a estrutura de dados necessária para criar um novo workflow,
 * incluindo validações de entrada e transformações de dados.
 * @example
 * const createWorkflowDto = new CreateWorkflowDto();
 * createWorkflowDto.name = 'Aprovar Documento';
 * createWorkflowDto.description = 'Workflow de aprovação';
 * createWorkflowDto.type = 'APPROVAL';
 */
export class CreateWorkflowDto {
  /**
   * Nome do workflow
   * @type {string}
   * @description Nome identificador do workflow, obrigatório e único
   * @example 'Aprovar Documento'
   */
  @ApiProperty({ example: 'Aprovar Documento' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name!: string;

  /**
   * Descrição do workflow
   * @type {string}
   * @description Descrição detalhada do propósito e funcionamento do workflow
   * @example 'Workflow de aprovação'
   */
  @ApiProperty({ example: 'Workflow de aprovação' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  /**
   * Tipo do workflow
   * @type {string}
   * @description Tipo que define a categoria e comportamento do workflow
   * @example 'APPROVAL'
   */
  @ApiProperty({ example: 'APPROVAL' })
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  type!: string;

  /**
   * ID do usuário proprietário
   * @type {string}
   * @description Identificador único do usuário que criou o workflow
   * @example 'user-uuid'
   */
  @ApiProperty({ example: 'user-uuid', required: false })
  @IsOptional()
  @IsString()
  userId?: string;
}
