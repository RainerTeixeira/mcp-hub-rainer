/**
 * @fileoverview Controlador de gerenciamento de usuários
 * @description Este arquivo define o controlador responsável por gerenciar
 * operações relacionadas aos usuários autenticados, incluindo obtenção
 * de perfil e informações básicas do usuário.
 * @author Rainer
 * @version 1.0.0
 */

import { Controller, Get, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../../application/services/users.service';

/**
 * Controlador responsável por gerenciar operações de usuários
 * @class UsersController
 * @description Fornece endpoints para obtenção de dados do usuário autenticado.
 * Todos os endpoints requerem autenticação JWT válida.
 * Endpoints disponíveis:
 * - GET /users/profile - Obter perfil completo do usuário
 * - GET /users/me - Obter informações básicas do usuário
 * @example
 * // O controlador é registrado automaticamente no UsersModule
 * // e disponibiliza as rotas em /users/*
 */
@ApiTags('Usuários')
@Controller('users')
export class UsersController {
  /**
   * Construtor do controlador de usuários
   * @param {UsersService} usersService - Serviço de usuários injetado
   * @description Injeta o serviço de usuários para uso nos endpoints
   */
  constructor(private readonly usersService: UsersService) {}

  /**
   * Obtém o perfil completo do usuário autenticado
   * @method getProfile
   * @description Retorna todas as informações detalhadas do perfil do usuário
   * que está autenticado na sessão atual. Requer autenticação JWT válida.
   * @param {any} req - Objeto de requisição contendo dados do usuário autenticado
   * @returns {Promise<any>} Dados completos do perfil do usuário
   * @throws {UnauthorizedException} Quando o usuário não está autenticado
   * @example
   * // GET /users/profile
   * // Headers: { Authorization: "Bearer <token>" }
   * // Response: { id: "123", email: "user@example.com", name: "User", role: "USER", ... }
   */
  @Get('profile')
  @ApiOperation({ summary: 'Obter perfil completo do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Perfil retornado com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiBearerAuth()
  async getProfile(@Req() req: any) {
    if (!req.user?.id) {
      throw new UnauthorizedException('Usuário não autenticado');
    }
    return await this.usersService.getProfile(req.user.id);
  }

  /**
   * Obtém informações básicas do usuário autenticado
   * @method getMe
   * @description Retorna informações essenciais do usuário autenticado,
   * como ID, email e nome. Versão simplificada do perfil completo.
   * @param {any} req - Objeto de requisição contendo dados do usuário autenticado
   * @returns {Promise<any>} Informações básicas do usuário
   * @throws {UnauthorizedException} Quando o usuário não está autenticado
   * @example
   * // GET /users/me
   * // Headers: { Authorization: "Bearer <token>" }
   * // Response: { id: "123", email: "user@example.com", name: "User" }
   */
  @Get('me')
  @ApiOperation({ summary: 'Obter informações básicas do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Informações retornadas com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiBearerAuth()
  async getMe(@Req() req: any) {
    if (!req.user?.id) {
      throw new UnauthorizedException('Usuário não autenticado');
    }
    return await this.usersService.getMe(req.user.id);
  }
}
