/**
 * @fileoverview DTO para análise de frontend com Playwright
 * @description Este arquivo define o Data Transfer Object para análise de páginas web
 * em execução usando Playwright, incluindo detecção de erros, problemas de acessibilidade
 * e performance.
 * @author Rainer
 * @version 1.0.0
 */

import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para análise de frontend
 * @class AnalyzeFrontendDto
 * @description Define a estrutura de dados necessária para analisar páginas web em execução,
 * incluindo validações de entrada e configurações de análise.
 * @example
 * const analyzeFrontendDto = new AnalyzeFrontendDto();
 * analyzeFrontendDto.url = 'http://localhost:3000';
 * analyzeFrontendDto.waitForSelector = '#app';
 */
export class AnalyzeFrontendDto {
  /**
   * URL da página a ser analisada
   * @type {string}
   * @description URL completa da página web que será analisada
   * @example 'http://localhost:3000'
   */
  @ApiProperty({ example: 'http://localhost:3000', description: 'URL da página a ser analisada' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  url!: string;

  /**
   * Seletor CSS para aguardar antes de analisar (opcional)
   * @type {string}
   * @description Seletor CSS que indica que a página carregou completamente
   * @example '#app'
   */
  @ApiProperty({
    example: '#app',
    required: false,
    description: 'Seletor CSS para aguardar antes de analisar',
  })
  @IsString()
  @IsOptional()
  waitForSelector?: string;

  /**
   * Timeout em milissegundos (opcional)
   * @type {number}
   * @description Tempo máximo de espera para carregar a página
   * @default 30000
   */
  @ApiProperty({
    example: 30000,
    required: false,
    default: 30000,
    description: 'Timeout em milissegundos',
  })
  @IsNumber()
  @IsOptional()
  @Min(1000)
  @Max(120000)
  timeout?: number;

  /**
   * Capturar screenshot (opcional)
   * @type {boolean}
   * @description Se deve capturar screenshot da página analisada
   * @default false
   */
  @ApiProperty({
    example: false,
    required: false,
    default: false,
    description: 'Capturar screenshot da página',
  })
  @IsBoolean()
  @IsOptional()
  captureScreenshot?: boolean;

  /**
   * Verificar acessibilidade (opcional)
   * @type {boolean}
   * @description Se deve verificar problemas de acessibilidade
   * @default true
   */
  @ApiProperty({
    example: true,
    required: false,
    default: true,
    description: 'Verificar problemas de acessibilidade',
  })
  @IsBoolean()
  @IsOptional()
  checkAccessibility?: boolean;

  /**
   * Verificar performance (opcional)
   * @type {boolean}
   * @description Se deve verificar métricas de performance
   * @default true
   */
  @ApiProperty({
    example: true,
    required: false,
    default: true,
    description: 'Verificar métricas de performance',
  })
  @IsBoolean()
  @IsOptional()
  checkPerformance?: boolean;
}
