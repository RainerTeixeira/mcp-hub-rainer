/**
 * @fileoverview Serviço de gerenciamento de usuários
 * @description Este arquivo define o serviço responsável pelo CRUD e operações
 * relacionadas aos usuários da aplicação.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';

/**
 * Serviço responsável pelo gerenciamento de usuários
 * @class UsersService
 * @description Gerencia operações CRUD de usuários, incluindo criação, busca,
 * atualização e remoção de usuários, bem como operações específicas como
 * obter perfil e buscar por email.
 * @example
 * // Injetar o serviço
 * constructor(private usersService: UsersService) {}
 *
 * // Usar para buscar usuário
 * const user = await this.usersService.findOne(userId);
 */
@Injectable()
export class UsersService {
  /**
   * Construtor do UsersService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtém o perfil completo de um usuário
   * @async
   * @method getProfile
   * @description Busca informações detalhadas do perfil de um usuário específico.
   * @param {string} userId - ID do usuário
   * @returns {Promise<Object>} Dados completos do perfil do usuário
   * @throws {NotFoundException} Quando o usuário não é encontrado
   * @example
   * const profile = await this.usersService.getProfile('user-id-123');
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        emailVerified: true,
        isActive: true,
        lastLogin: true,
        settings: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Obtém informações básicas do usuário autenticado
   * @async
   * @method getMe
   * @description Busca informações básicas do usuário autenticado (perfil resumido).
   * @param {string} userId - ID do usuário autenticado
   * @returns {Promise<Object>} Dados básicos do usuário
   * @throws {NotFoundException} Quando o usuário não é encontrado
   * @example
   * const me = await this.usersService.getMe('user-id-123');
   */
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Lista todos os usuários
   * @async
   * @method findAll
   * @description Busca todos os usuários cadastrados com informações básicas.
   * @returns {Promise<Array>} Lista de usuários com dados básicos
   * @example
   * const users = await this.usersService.findAll();
   */
  async findAll() {
    return await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  /**
   * Busca um usuário por ID
   * @async
   * @method findOne
   * @description Busca um usuário específico pelo seu ID.
   * @param {string} id - ID do usuário
   * @returns {Promise<Object>} Dados do usuário encontrado
   * @throws {NotFoundException} Quando o usuário não é encontrado
   * @example
   * const user = await this.usersService.findOne('user-id-123');
   */
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        emailVerified: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Busca um usuário por email
   * @async
   * @method findByEmail
   * @description Busca um usuário específico pelo seu endereço de email.
   * @param {string} email - Email do usuário
   * @returns {Promise<Object|null>} Dados completos do usuário ou null se não encontrado
   * @example
   * const user = await this.usersService.findByEmail('user@example.com');
   */
  async findByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Cria um novo usuário
   * @async
   * @method create
   * @description Cria um novo usuário no sistema com os dados fornecidos.
   * @param {any} data - Dados do usuário a ser criado
   * @returns {Promise<Object>} Dados do usuário criado
   * @example
   * const newUser = await this.usersService.create({
   *   name: 'João Silva',
   *   email: 'joao@example.com',
   *   password: 'hashedPassword'
   * });
   */
  async create(data: any) {
    return await this.prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });
  }

  /**
   * Atualiza dados de um usuário
   * @async
   * @method update
   * @description Atualiza os dados de um usuário existente.
   * @param {string} id - ID do usuário a ser atualizado
   * @param {any} data - Dados a serem atualizados
   * @returns {Promise<Object>} Dados atualizados do usuário
   * @throws {NotFoundException} Quando o usuário não é encontrado
   * @example
   * const updatedUser = await this.usersService.update('user-id-123', {
   *   name: 'Novo Nome',
   *   avatar: 'nova-url-avatar.jpg'
   * });
   */
  async update(id: string, data: any) {
    await this.findOne(id);

    return await this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        emailVerified: true,
        isActive: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Remove um usuário
   * @async
   * @method remove
   * @description Remove um usuário do sistema.
   * @param {string} id - ID do usuário a ser removido
   * @returns {Promise<Object>} Dados do usuário removido
   * @throws {NotFoundException} Quando o usuário não é encontrado
   * @example
   * const removedUser = await this.usersService.remove('user-id-123');
   */
  async remove(id: string) {
    await this.findOne(id);

    return await this.prisma.user.delete({
      where: { id },
    });
  }
}
