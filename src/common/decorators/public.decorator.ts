/**
 * @fileoverview Decorador para rotas públicas
 * @description Este arquivo define um decorador que marca rotas como públicas,
 * permitindo acesso sem autenticação JWT.
 * @author Rainer
 * @version 1.0.0
 */

import { SetMetadata } from '@nestjs/common';

/**
 * Chave de metadata para identificar rotas públicas
 * @constant {string} IS_PUBLIC_KEY
 * @description Chave usada para marcar rotas como públicas nos metadados do NestJS
 */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorador que marca rotas como públicas (sem autenticação)
 * @function Public
 * @description Permite que endpoints específicos sejam acessados sem autenticação JWT.
 * Usado em conjunto com o JwtAuthGuard que verifica esta metadata.
 * @returns {CustomDecorator} Decorador personalizado para rotas
 * @example
 * // Aplicar em um endpoint para torná-lo público
 * @Public()
 * @Get('login')
 * async login() {
 *   // Este endpoint não requer autenticação
 * }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
