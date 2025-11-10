/**
 * @fileoverview DTO para execução de comandos
 * @description Este arquivo define o Data Transfer Object para execução de comandos shell
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para execução de comandos
 * @class ExecCommandDto
 * @description Define a estrutura de dados necessária para executar comandos shell
 */
export class ExecCommandDto {
  /**
   * Comando a ser executado
   * @type {string}
   */
  @ApiProperty({
    example: 'npm run test',
    description:
      'Comando shell a ser executado (ex: "npm run test", "prisma migrate dev", "npm run build")',
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  command!: string;

  /**
   * Diretório de trabalho (opcional, padrão: raiz do projeto)
   * @type {string}
   */
  @ApiProperty({ example: './src', required: false })
  @IsString()
  @IsOptional()
  cwd?: string;

  /**
   * Timeout em milissegundos (opcional, padrão: 60000)
   * @type {number}
   */
  @ApiProperty({
    example: 60000,
    required: false,
    description: 'Timeout em milissegundos (padrão: COMMAND_TIMEOUT do env ou 60000)',
  })
  @IsNumber()
  @IsOptional()
  @Min(1000)
  timeout?: number;
}
