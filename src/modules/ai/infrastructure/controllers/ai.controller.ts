/**
 * @fileoverview Controlador de inteligência artificial
 * @description Este arquivo define o controlador responsável por gerenciar
 * operações relacionadas à IA, incluindo análise de código e gerenciamento
 * de sessões de IA.
 * @author Rainer
 * @version 1.0.0
 */

import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Put,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../../../common/decorators/public.decorator';
import { AiAnalysisService } from '../../application/services/ai-analysis.service';
import { AiSessionService } from '../../application/services/ai-session.service';
import { AnalyzeCodeDto } from '../../application/dto/analyze-code.dto';
import { RefactorCodeDto } from '../../application/dto/refactor-code.dto';
import { ExecCommandDto } from '../../application/dto/exec-command.dto';
import { AnalyzeFrontendDto } from '../../application/dto/analyze-frontend.dto';
import { CreateSessionDto } from '../../application/dto/create-session.dto';
import { UpdateSessionDto } from '../../application/dto/update-session.dto';
import { FrontendAnalysisService } from '../../application/services/frontend-analysis.service';

/**
 * Controlador responsável por gerenciar operações de inteligência artificial
 * @class AiController
 * @description Fornece endpoints para análise de código com IA e gerenciamento
 * completo de sessões de IA (CRUD). Combina funcionalidades de análise e sessões.
 * Endpoints disponíveis:
 * - POST /ai/analyze - Analisar código com IA
 * - GET /ai/metrics - Obter métricas de análises
 * - POST /ai/sessions - Criar sessão de IA
 * - GET /ai/sessions - Listar sessões
 * - GET /ai/sessions/:id - Obter sessão específica
 * - PATCH/PUT /ai/sessions/:id - Atualizar sessão
 * - DELETE /ai/sessions/:id - Deletar sessão
 * @example
 * // O controlador é registrado automaticamente no AiModule
 * // e disponibiliza as rotas em /ai/*
 */
@ApiTags('IA')
@Controller('ai')
export class AiController {
  /**
   * Construtor do controlador de IA
   * @param {AiAnalysisService} aiAnalysisService - Serviço de análise de código com IA
   * @param {AiSessionService} aiSessionService - Serviço de gerenciamento de sessões de IA
   * @description Injeta os serviços necessários para análise de código e gerenciamento de sessões
   */
  constructor(
    private readonly aiAnalysisService: AiAnalysisService,
    private readonly aiSessionService: AiSessionService,
    private readonly frontendAnalysisService: FrontendAnalysisService,
  ) {}

  /**
   * Analisa código usando inteligência artificial
   * @method analyzeCode
   * @description Processa código fornecido usando IA para análise de qualidade,
   * detecção de problemas, sugestões de melhoria e métricas de complexidade.
   * @param {AnalyzeCodeDto} data - Dados contendo código e linguagem para análise
   * @param {any} req - Objeto de requisição contendo dados do usuário
   * @returns {Promise<any>} Resultado da análise com métricas e sugestões
   * @throws {BadRequestException} Quando código ou linguagem não são fornecidos
   * @example
   * // POST /ai/analyze
   * // Body: { code: "function test() { return 1; }", language: "javascript" }
   * // Response: { analysis: {...}, suggestions: [...], metrics: {...} }
   */
  @Post('analyze')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Analisar código com IA' })
  @ApiResponse({ status: 201, description: 'Análise realizada com sucesso' })
  @ApiResponse({ status: 400, description: 'Código ou linguagem inválidos' })
  @ApiResponse({ status: 401, description: 'Token de autenticação inválido' })
  async analyzeCode(@Body() data: AnalyzeCodeDto, @Req() req: any) {
    // Validação manual para garantir que os campos obrigatórios estão presentes
    if (!data.code || !data.language) {
      throw new BadRequestException('Código e linguagem são obrigatórios');
    }
    const userId = req.user?.id ?? (data as any)?.userId;
    const result = await this.aiAnalysisService.analyzeCode(
      data.code,
      data.language,
      userId,
      data.filePath,
      data.focus || 'all',
    );
    // manter compatibilidade: resposta plana e aninhada
    return { ...result, analysis: result } as any;
  }

  /**
   * Obtém métricas de análises de IA realizadas
   * @method getMetrics
   * @description Retorna estatísticas e métricas das análises de código
   * realizadas, incluindo contadores e dados agregados.
   * @param {any} req - Objeto de requisição contendo parâmetros de consulta
   * @returns {Promise<any>} Métricas e estatísticas das análises
   * @example
   * // GET /ai/metrics?limit=20
   * // Response: { totalAnalyses: 150, averageScore: 8.5, ... }
   */
  @Get('metrics')
  @ApiOperation({ summary: 'Obter métricas de IA' })
  @ApiResponse({ status: 200, description: 'Métricas obtidas com sucesso' })
  async getMetrics(@Req() req: any) {
    const limit = req.query?.limit ? parseInt(req.query.limit) : undefined;
    return await this.aiAnalysisService.getMetrics(limit);
  }

  /**
   * Cria uma nova sessão de IA
   * @method createSession
   * @description Cria uma nova sessão de IA com configurações específicas
   * de modelo, provedor e parâmetros. Endpoint público que não requer autenticação.
   * @param {CreateSessionDto} createSessionDto - Dados para criação da sessão
   * @returns {Promise<any>} Dados da sessão criada
   * @throws {BadRequestException} Quando dados obrigatórios não são fornecidos
   * @example
   * // POST /ai/sessions
   * // Body: { name: "Análise Code", model: "gpt-4", provider: "openai" }
   * // Response: { id: "123", name: "Análise Code", ... }
   */
  @Public()
  @Post('sessions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar nova sessão de IA' })
  @ApiResponse({ status: 201, description: 'Sessão criada com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async createSession(@Body() createSessionDto: CreateSessionDto) {
    // Validação manual para garantir que os campos obrigatórios estão presentes
    if (!createSessionDto.name || !createSessionDto.model || !createSessionDto.provider) {
      throw new BadRequestException('Nome, modelo e provedor são obrigatórios');
    }
    return await this.aiSessionService.create(createSessionDto);
  }

  /**
   * Lista todas as sessões de IA disponíveis
   * @method findAllSessions
   * @description Retorna lista de todas as sessões de IA, com opção de
   * filtrar por provedor específico. Endpoint público que não requer autenticação.
   * @param {any} req - Objeto de requisição contendo parâmetros de consulta
   * @returns {Promise<any[]>} Lista de sessões de IA
   * @example
   * // GET /ai/sessions?provider=openai
   * // Response: [{ id: "123", name: "Session 1", provider: "openai" }, ...]
   */
  @Public()
  @Get('sessions')
  @ApiOperation({ summary: 'Listar todas as sessões de IA' })
  @ApiResponse({ status: 200, description: 'Lista de sessões retornada com sucesso' })
  async findAllSessions(@Req() req: any) {
    const provider = req.query?.provider;
    return await this.aiSessionService.findAll(provider);
  }

  /**
   * Obtém detalhes de uma sessão específica de IA
   * @method findOneSession
   * @description Retorna informações completas de uma sessão de IA específica
   * identificada pelo ID. Endpoint público que não requer autenticação.
   * @param {string} id - ID único da sessão de IA
   * @returns {Promise<any>} Dados completos da sessão
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * // GET /ai/sessions/123
   * // Response: { id: "123", name: "Session", model: "gpt-4", ... }
   */
  @Public()
  @Get('sessions/:id')
  @ApiOperation({ summary: 'Obter detalhes de uma sessão específica' })
  @ApiResponse({ status: 200, description: 'Sessão encontrada' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async findOneSession(@Param('id') id: string) {
    return await this.aiSessionService.findOne(id);
  }

  /**
   * Atualiza uma sessão de IA existente (PATCH)
   * @method updateSession
   * @description Atualiza parcialmente uma sessão de IA com novos dados.
   * Permite modificar configurações como nome, modelo ou parâmetros.
   * @param {string} id - ID único da sessão a ser atualizada
   * @param {UpdateSessionDto} updateSessionDto - Dados para atualização
   * @returns {Promise<any>} Dados da sessão atualizada
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * // PATCH /ai/sessions/123
   * // Body: { name: "Novo Nome" }
   * // Response: { id: "123", name: "Novo Nome", ... }
   */
  @Public()
  @Patch('sessions/:id')
  @ApiOperation({ summary: 'Atualizar sessão de IA' })
  @ApiResponse({ status: 200, description: 'Sessão atualizada com sucesso' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async updateSession(@Param('id') id: string, @Body() updateSessionDto: UpdateSessionDto) {
    return await this.aiSessionService.update(id, updateSessionDto);
  }

  /**
   * Atualiza uma sessão de IA existente (PUT)
   * @method replaceSession
   * @description Método alternativo para atualização de sessão usando PUT.
   * Funcionalidade idêntica ao PATCH, mantido para compatibilidade.
   * @param {string} id - ID único da sessão a ser atualizada
   * @param {UpdateSessionDto} updateSessionDto - Dados para atualização
   * @returns {Promise<any>} Dados da sessão atualizada
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * // PUT /ai/sessions/123
   * // Body: { name: "Novo Nome" }
   * // Response: { id: "123", name: "Novo Nome", ... }
   */
  @Public()
  @Put('sessions/:id')
  @ApiOperation({ summary: 'Atualizar sessão de IA (PUT)' })
  @ApiResponse({ status: 200, description: 'Sessão atualizada com sucesso' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async replaceSession(@Param('id') id: string, @Body() updateSessionDto: UpdateSessionDto) {
    return await this.aiSessionService.update(id, updateSessionDto);
  }

  /**
   * Remove uma sessão de IA do sistema
   * @method removeSession
   * @description Deleta permanentemente uma sessão de IA e todos os dados
   * associados. Operação irreversível.
   * @param {string} id - ID único da sessão a ser removida
   * @returns {Promise<any>} Confirmação da remoção
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * // DELETE /ai/sessions/123
   * // Response: { message: "Sessão removida com sucesso" }
   */
  @Public()
  @Delete('sessions/:id')
  @ApiOperation({ summary: 'Deletar sessão de IA' })
  @ApiResponse({ status: 200, description: 'Sessão deletada com sucesso' })
  @ApiResponse({ status: 404, description: 'Sessão não encontrada' })
  async removeSession(@Param('id') id: string) {
    return await this.aiSessionService.remove(id);
  }

  /**
   * Refatora código usando IA
   * @method refactorCode
   * @description Refatora código seguindo boas práticas e padrões da stack
   * @param {RefactorCodeDto} data - Dados contendo código, objetivo e opções
   * @returns {Promise<any>} Código refatorado
   * @throws {BadRequestException} Quando código ou objetivo não são fornecidos
   * @example
   * // POST /ai/refactor
   * // Body: { code: "function old() {...}", goal: "melhorar performance" }
   * // Response: { refactoredCode: "..." }
   */
  @Post('refactor')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refatorar código com IA' })
  @ApiResponse({ status: 200, description: 'Código refatorado com sucesso' })
  @ApiResponse({ status: 400, description: 'Código ou objetivo inválidos' })
  async refactorCode(@Body() data: RefactorCodeDto) {
    if (!data.code || !data.goal) {
      throw new BadRequestException('Código e objetivo são obrigatórios');
    }
    const refactoredCode = await this.aiAnalysisService.refactorCode(
      data.code,
      data.goal,
      data.filePath,
      data.language,
    );
    return { refactoredCode };
  }

  /**
   * Executa comandos shell de forma segura
   * @method execCommand
   * @description Executa comandos shell no projeto (npm, prisma, git, etc)
   * @param {ExecCommandDto} data - Dados contendo comando e opções
   * @returns {Promise<any>} Saída do comando
   * @throws {BadRequestException} Quando comando não é fornecido
   * @throws {Error} Quando comando não é permitido ou falha
   * @example
   * // POST /ai/exec
   * // Body: { command: "npm run test", cwd: "./src", timeout: 30000 }
   * // Response: { output: "..." }
   */
  @Post('exec')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Executar comando shell' })
  @ApiResponse({ status: 200, description: 'Comando executado com sucesso' })
  @ApiResponse({ status: 400, description: 'Comando inválido' })
  @ApiResponse({ status: 403, description: 'Comando não permitido' })
  async execCommand(@Body() data: ExecCommandDto) {
    if (!data.command) {
      throw new BadRequestException('Comando é obrigatório');
    }
    const output = await this.aiAnalysisService.execCommand(data.command, data.cwd, data.timeout);
    return { output };
  }

  /**
   * Analisa uma página web em execução usando Playwright
   * @method analyzeFrontend
   * @description Analisa uma página web rodando no navegador usando Playwright,
   * detectando erros do console, problemas de acessibilidade, performance e elementos quebrados.
   * Endpoint público que não requer autenticação.
   * @param {AnalyzeFrontendDto} data - Dados contendo URL e configurações de análise
   * @param {any} req - Objeto de requisição contendo dados do usuário
   * @returns {Promise<any>} Resultado da análise com erros, métricas e problemas encontrados
   * @throws {BadRequestException} Quando URL é inválida ou a página não carrega
   * @example
   * // POST /ai/analyze-frontend
   * // Body: { url: "http://localhost:3000", waitForSelector: "#app", checkAccessibility: true }
   * // Response: { consoleErrors: [...], accessibilityIssues: [...], performance: {...} }
   */
  @Public()
  @Post('analyze-frontend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Analisar página web com Playwright' })
  @ApiResponse({ status: 200, description: 'Análise realizada com sucesso' })
  @ApiResponse({ status: 400, description: 'URL inválida ou erro ao analisar página' })
  async analyzeFrontend(@Body() data: AnalyzeFrontendDto, @Req() req: any) {
    if (!data.url) {
      throw new BadRequestException('URL é obrigatória');
    }
    const userId = req.user?.id ?? (data as any)?.userId;
    const result = await this.frontendAnalysisService.analyzeFrontend(data, userId);
    return result;
  }
}
