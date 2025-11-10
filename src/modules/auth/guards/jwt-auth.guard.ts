/**
 * @fileoverview JWT Authentication Guard
 * @description Este arquivo define o guard de autenticação JWT (`JwtAuthGuard`),
 * responsável por proteger rotas e validar tokens JWT em requisições HTTP.
 * Também define a interface `JwtPayload` para a estrutura do payload do token.
 * @author Rainer
 * @version 1.0.0
 */
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';
import { AuthJwtService } from '../infrastructure/services/jwt.service';

/**
 * Interface que define a estrutura do payload do JWT
 * @interface JwtPayload
 * @property {string} sub - Assunto do token (geralmente o ID do usuário)
 * @property {string} email - Endereço de email do usuário
 * @property {string} role - Papel do usuário (ex: ADMIN, USER)
 * @property {number} [iat] - Timestamp de emissão do token (opcional)
 * @property {number} [exp] - Timestamp de expiração do token (opcional)
 */
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * Guard de Autenticação JWT
 * @class JwtAuthGuard
 * @description Implementa `CanActivate` para proteger rotas. Verifica a presença
 * e validade de um token JWT no cabeçalho `Authorization`. Rotas marcadas com
 * `@Public()` são excluídas da validação.
 * @example
 * // Usar em um controlador ou método de rota:
 * @UseGuards(JwtAuthGuard)
 * @Get('profile')
 * getProfile(@Req() req) { ... }
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  /**
   * Construtor do JwtAuthGuard
   * @constructor
   * @param {Reflector} reflector - Usado para ler metadados de decoradores (ex: @Public)
   * @param {AuthJwtService} authJwtService - Serviço para verificar e decodificar tokens JWT
   */
  constructor(
    private reflector: Reflector,
    private readonly authJwtService: AuthJwtService,
  ) {}

  /**
   * Valida se a requisição pode ser ativada (se o usuário está autenticado e autorizado)
   * @async
   * @method canActivate
   * @param {ExecutionContext} context - O contexto da execução atual (inclui request, response, etc.)
   * @returns {Promise<boolean>} Retorna `true` se a rota pode ser ativada, `false` caso contrário.
   * @throws {UnauthorizedException} Se o token estiver ausente, malformado, inválido ou expirado.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }
    const req = context.switchToHttp().getRequest();
    const authHeader = req.headers?.authorization as string | undefined;
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing');
    }

    const [type, token] = authHeader.split(' ');
    if (!token || type !== 'Bearer') {
      throw new UnauthorizedException('Invalid authorization header');
    }

    try {
      const payload = (await this.authJwtService.verifyToken(token)) as JwtPayload;
      // Attach user info to request for downstream handlers
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
      return true;
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
