/**
 * @fileoverview Controlador de autenticação e autorização
 * @description Este arquivo define o controlador responsável por gerenciar
 * todas as rotas relacionadas à autenticação de usuários, incluindo login,
 * registro, renovação de tokens e obtenção de perfil.
 * @author Rainer
 * @version 1.0.0
 */

import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from '../../application/services/auth.service';
import { LoginDto } from '../../application/dto/login.dto';
import { RegisterDto } from '../../application/dto/register.dto';
import { AuthResponseDto } from '../../application/dto/auth-response.dto';
import { Public } from '../../../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

/**
 * Controlador responsável por gerenciar autenticação de usuários
 * @class AuthController
 * @description Fornece endpoints para login, registro, renovação de tokens
 * e obtenção de perfil do usuário. Utiliza JWT para autenticação e autorização.
 * Endpoints disponíveis:
 * - GET /auth/profile - Obter perfil do usuário autenticado
 * - POST /auth/login - Realizar login
 * - POST /auth/register - Registrar novo usuário
 * - POST /auth/refresh - Renovar token de acesso
 * @example
 * // O controlador é registrado automaticamente no AuthModule
 * // e disponibiliza as rotas em /auth/*
 */
@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  /**
   * Construtor do controlador de autenticação
   * @param {AuthService} authService - Serviço de autenticação injetado
   * @description Injeta o serviço de autenticação para uso nos endpoints
   */
  constructor(private readonly authService: AuthService) {}

  /**
   * Obtém o perfil completo do usuário autenticado
   * @method getProfile
   * @description Retorna as informações completas do perfil do usuário
   * que está autenticado na sessão atual. Requer autenticação JWT válida.
   * @param {any} req - Objeto de requisição contendo dados do usuário autenticado
   * @returns {Promise<any>} Dados completos do perfil do usuário
   * @throws {UnauthorizedException} Quando o usuário não está autenticado
   * @example
   * // GET /auth/profile
   * // Headers: { Authorization: "Bearer <token>" }
   * // Response: { id: "123", email: "user@example.com", name: "User", ... }
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obter perfil do usuário' })
  @ApiResponse({ status: 200, description: 'Perfil obtido com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async getProfile(@Req() req: any): Promise<any> {
    if (!req.user?.id) {
      throw new UnauthorizedException('Usuário não autenticado');
    }
    return await this.authService.getProfile(req.user.id);
  }

  /**
   * Realiza o login do usuário no sistema
   * @method login
   * @description Autentica o usuário com email e senha, retornando tokens JWT
   * para acesso às rotas protegidas. Endpoint público que não requer autenticação.
   * @param {LoginDto} dto - Dados de login contendo email e senha
   * @returns {Promise<AuthResponseDto>} Tokens de acesso e dados do usuário
   * @throws {UnauthorizedException} Quando as credenciais são inválidas
   * @example
   * // POST /auth/login
   * // Body: { email: "user@example.com", password: "password123" }
   * // Response: { accessToken: "...", refreshToken: "...", user: {...} }
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login de usuário' })
  @ApiResponse({ status: 200, description: 'Login realizado com sucesso', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas' })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return await this.authService.login(dto);
  }

  /**
   * Registra um novo usuário no sistema
   * @method register
   * @description Cria uma nova conta de usuário com email, senha e nome opcional.
   * Retorna tokens JWT para acesso imediato. Endpoint público que não requer autenticação.
   * @param {RegisterDto} dto - Dados de registro contendo email, senha e nome opcional
   * @returns {Promise<AuthResponseDto>} Tokens de acesso e dados do usuário criado
   * @throws {ConflictException} Quando o email já está cadastrado
   * @example
   * // POST /auth/register
   * // Body: { email: "user@example.com", password: "password123", name: "User Name" }
   * // Response: { accessToken: "...", refreshToken: "...", user: {...} }
   */
  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registro de novo usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso', type: AuthResponseDto })
  @ApiResponse({ status: 409, description: 'Email já cadastrado' })
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return await this.authService.register(dto);
  }

  /**
   * Renova o token de acesso usando o refresh token
   * @method refreshToken
   * @description Gera um novo par de tokens (access e refresh) usando um refresh token válido.
   * Permite manter a sessão do usuário ativa sem necessidade de novo login.
   * Endpoint público que não requer autenticação JWT.
   * @param {string} refreshToken - Token de renovação válido
   * @returns {Promise<AuthResponseDto>} Novos tokens de acesso e dados do usuário
   * @throws {UnauthorizedException} Quando o refresh token é inválido ou expirado
   * @example
   * // POST /auth/refresh
   * // Body: { refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
   * // Response: { accessToken: "...", refreshToken: "...", user: {...} }
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renovar token de acesso' })
  @ApiResponse({ status: 200, description: 'Token renovado com sucesso', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async refreshToken(@Body('refreshToken') refreshToken: string): Promise<AuthResponseDto> {
    const res = await this.authService.refreshToken(refreshToken);
    // Compatibilidade com testes que esperam snake_case
    return Object.assign({}, res, {
      access_token: (res as any).accessToken,
      refresh_token: (res as any).refreshToken,
    });
  }
}
