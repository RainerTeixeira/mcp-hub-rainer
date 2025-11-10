/**
 * @fileoverview DTO para atualização de workflows
 * @description Este arquivo define o Data Transfer Object para atualização de workflows,
 * incluindo validações e transformações necessárias.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para atualização de workflows
 * @class UpdateWorkflowDto
 * @description Define a estrutura de dados necessária para atualizar um workflow existente,
 * com todos os campos opcionais para permitir atualizações parciais.
 * @example
 * const updateWorkflowDto = new UpdateWorkflowDto();
 * updateWorkflowDto.title = 'Título Atualizado';
 * updateWorkflowDto.description = 'Descrição Atualizada';
 */
export class UpdateWorkflowDto {
  /**
   * Título do workflow
   * @type {string}
   * @description Título atualizado do workflow, campo opcional
   * @example 'Título Atualizado'
   */
  @ApiProperty({ example: 'Título Atualizado' })
  @IsOptional()
  @IsString()
  title?: string;

  /**
   * Descrição do workflow
   * @type {string}
   * @description Descrição atualizada do workflow, campo opcional
   * @example 'Descrição Atualizada'
   */
  @ApiProperty({ example: 'Descrição Atualizada' })
  @IsOptional()
  @IsString()
  description?: string;
}
