/**
 * @fileoverview Serviço de autenticação
 * @description Este arquivo define o serviço responsável pela autenticação de usuários,
 * geração de tokens JWT, hash de senhas e validação de credenciais.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

/**
 * Serviço responsável pela autenticação de usuários
 * @class AuthService
 * @description Gerencia autenticação, validação de credenciais, geração de tokens JWT
 * e operações relacionadas à segurança de senhas.
 * @example
 * // Injetar o serviço
 * constructor(private authService: AuthService) {}
 *
 * // Usar para autenticação
 * const tokens = await this.authService.generateTokens(user);
 */
@Injectable()
export class AuthService {
  /**
   * Construtor do AuthService
   * @constructor
   * @param {JwtService} jwtService - Serviço JWT para geração e verificação de tokens
   */
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Valida credenciais de usuário
   * @async
   * @method validateUser
   * @description Valida email e senha do usuário. Atualmente retorna null,
   * implementação específica deve ser adicionada conforme necessário.
   * @param {string} email - Email do usuário para validação
   * @param {string} password - Senha do usuário para validação
   * @returns {Promise<any>} Dados do usuário autenticado ou null se inválido
   * @example
   * const user = await this.authService.validateUser('user@example.com', 'password');
   */
  async validateUser(email: string, password: string): Promise<any> {
    // Implementar lógica de validação
    return null;
  }

  /**
   * Gera token JWT para usuário autenticado
   * @async
   * @method generateToken
   * @description Cria um token de acesso JWT com payload contendo ID e email do usuário.
   * @param {User} user - Dados do usuário autenticado
   * @returns {Promise<string>} Token de acesso JWT
   * @example
   * const token = await this.authService.generateToken(user);
   */
  async generateToken(user: User): Promise<string> {
    const payload = { sub: user.id, email: user.email };
    return this.jwtService.sign(payload);
  }

  /**
   * Gera tokens de acesso e refresh para usuário autenticado
   * @async
   * @method generateTokens
   * @description Cria tanto token de acesso quanto refresh token com diferentes tempos de expiração.
   * @param {User} user - Dados do usuário autenticado
   * @returns {Promise<{accessToken: string, refreshToken: string}>} Objeto com tokens de acesso e refresh
   * @example
   * const { accessToken, refreshToken } = await this.authService.generateTokens(user);
   */
  async generateTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: user.id, email: user.email };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Gera hash seguro da senha
   * @async
   * @method hashPassword
   * @description Cria hash da senha usando bcrypt com salt gerado automaticamente.
   * @param {string} password - Senha em texto plano para fazer hash
   * @returns {Promise<string>} Hash da senha
   * @example
   * const hashedPassword = await this.authService.hashPassword('myPassword123');
   */
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt);
  }

  /**
   * Compara senha em texto plano com hash
   * @async
   * @method comparePasswords
   * @description Verifica se a senha em texto plano corresponde ao hash armazenado.
   * @param {string} plainText - Senha em texto plano
   * @param {string} hashedPassword - Hash da senha armazenado
   * @returns {Promise<boolean>} True se as senhas correspondem, false caso contrário
   * @example
   * const isValid = await this.authService.comparePasswords('password', hashedPassword);
   */
  async comparePasswords(plainText: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainText, hashedPassword);
  }

  /**
   * Verifica e decodifica token JWT
   * @async
   * @method verifyToken
   * @description Valida e decodifica um token JWT, retornando o payload se válido.
   * @param {string} token - Token JWT para verificar
   * @returns {Promise<any>} Payload do token se válido, null se inválido
   * @example
   * const payload = await this.authService.verifyToken(token);
   * if (payload) {
   *   // Token válido, usar payload
   * }
   */
  async verifyToken(token: string): Promise<any> {
    try {
      return this.jwtService.verify(token);
    } catch {
      return null;
    }
  }
}
