/**
 * @fileoverview Controlador de busca
 * @description Este arquivo define o controlador responsável por gerenciar
 * operações de busca, indexação de conteúdo e histórico de buscas.
 * @author Rainer
 * @version 1.0.0
 */

import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchService } from '../../application/services/search.service';
import { SearchQueryDto } from '../../application/dto/search-query.dto';
import { IndexContentDto } from '../../application/dto/index-content.dto';
import { Public } from '../../../../common/decorators/public.decorator';

/**
 * Controlador responsável por gerenciar operações de busca
 * @class SearchController
 * @description Fornece endpoints para busca de conteúdo, indexação
 * e histórico de buscas. Suporta busca em diferentes tipos de entidades.
 * Endpoints disponíveis:
 * - POST /search - Buscar conteúdo no sistema
 * - GET /search/history - Obter histórico de buscas
 * - POST /search/index - Indexar novo conteúdo
 * @example
 * // O controlador é registrado automaticamente no SearchModule
 * // e disponibiliza as rotas em /search/*
 */
@ApiTags('Busca')
@Controller('search')
export class SearchController {
  /**
   * Construtor do controlador de busca
   * @param {SearchService} searchService - Serviço de busca e indexação
   * @description Injeta o serviço necessário para operações de busca
   */
  constructor(private readonly searchService: SearchService) {}

  /**
   * Busca conteúdo no sistema
   * @method search
   * @description Realiza busca em diferentes tipos de entidades do sistema
   * (usuários, workflows, etc.) com base na consulta fornecida.
   * Endpoint público que não requer autenticação.
   * @param {SearchQueryDto} data - Dados da consulta de busca
   * @returns {Promise<any>} Resultados da busca com entidades encontradas
   * @throws {BadRequestException} Quando a consulta é inválida
   * @example
   * // POST /search
   * // Body: { query: "workflow", type: "WORKFLOW" }
   * // Response: { query: "workflow", results: { workflows: [...] }, total: 5 }
   */
  @Public()
  @Post()
  @ApiOperation({ summary: 'Buscar conteúdo no sistema' })
  @ApiResponse({ status: 200, description: 'Resultados da busca retornados' })
  @ApiResponse({ status: 400, description: 'Consulta inválida' })
  async search(@Body() data: SearchQueryDto) {
    return await this.searchService.search(data.query, data.type);
  }

  /**
   * Obtém histórico de buscas do usuário
   * @method getHistory
   * @description Retorna o histórico de buscas realizadas pelo usuário,
   * incluindo consultas anteriores e resultados.
   * @returns {Promise<any>} Histórico de buscas do usuário
   * @example
   * // GET /search/history
   * // Response: { history: [{ query: "test", timestamp: "...", results: {...} }] }
   */
  @Get('history')
  @ApiOperation({ summary: 'Obter histórico de buscas do usuário' })
  @ApiResponse({ status: 200, description: 'Histórico retornado com sucesso' })
  async getHistory() {
    return await this.searchService.getHistory();
  }

  /**
   * Indexa novo conteúdo para busca
   * @method index
   * @description Adiciona novo conteúdo ao índice de busca para que possa
   * ser encontrado em futuras consultas. Suporta diferentes tipos de entidades.
   * @param {IndexContentDto} data - Dados do conteúdo a ser indexado
   * @returns {Promise<any>} Confirmação da indexação
   * @throws {BadRequestException} Quando dados de indexação são inválidos
   * @example
   * // POST /search/index
   * // Body: { entityType: "WORKFLOW", entityId: "123", content: "...", title: "Workflow Test" }
   * // Response: { message: "Conteúdo indexado com sucesso", id: "index-456" }
   */
  @Post('index')
  @ApiOperation({ summary: 'Indexar novo conteúdo para busca' })
  @ApiResponse({ status: 201, description: 'Conteúdo indexado com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados de indexação inválidos' })
  async index(@Body() data: IndexContentDto) {
    return await this.searchService.index(data.entityType, data.entityId, data.content, data.title);
  }
}
