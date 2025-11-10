/**
 * @fileoverview Serviço de busca e indexação
 * @description Este arquivo define o serviço responsável por operações de busca
 * em usuários e workflows, bem como indexação de conteúdo e histórico de buscas.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';

/**
 * Serviço responsável por operações de busca e indexação
 * @class SearchService
 * @description Gerencia buscas em diferentes entidades do sistema,
 * indexação de conteúdo e histórico de buscas.
 * @example
 * // Injetar o serviço
 * constructor(private searchService: SearchService) {}
 *
 * // Usar para buscar
 * const results = await this.searchService.search('termo de busca');
 */
@Injectable()
export class SearchService {
  /**
   * Construtor do SearchService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Realiza busca em usuários e workflows
   * @async
   * @method search
   * @description Busca por usuários e workflows baseado em uma query de texto,
   * com opção de filtrar por tipo específico.
   * @param {string} query - Termo de busca
   * @param {string} [type] - Tipo específico para filtrar ('USER' ou 'WORKFLOW')
   * @returns {Promise<Object>} Resultados da busca com usuários e workflows
   * @example
   * // Buscar em todos os tipos
   * const results = await this.searchService.search('joão');
   *
   * // Buscar apenas usuários
   * const users = await this.searchService.search('joão', 'USER');
   */
  async search(query: string, type?: string) {
    const [users, workflows] = await Promise.all([
      !type || type === 'USER'
        ? this.prisma.user.findMany({
            where: {
              OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { email: { contains: query, mode: 'insensitive' } },
              ],
            },
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
            take: 10,
          })
        : [],
      !type || type === 'WORKFLOW'
        ? this.prisma.workflow.findMany({
            where: {
              OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : [],
    ]);

    return {
      query,
      results: {
        users,
        workflows,
      },
      total: users.length + workflows.length,
    };
  }

  /**
   * Indexa conteúdo para busca
   * @async
   * @method index
   * @description Adiciona conteúdo ao índice de busca para facilitar futuras consultas.
   * @param {string} entityType - Tipo da entidade sendo indexada
   * @param {string} entityId - ID único da entidade
   * @param {string} content - Conteúdo a ser indexado
   * @param {string} title - Título do conteúdo
   * @returns {Promise<Object>} Objeto contendo o índice criado
   * @example
   * const result = await this.searchService.index(
   *   'WORKFLOW',
   *   'workflow-id',
   *   'Conteúdo do workflow...',
   *   'Título do Workflow'
   * );
   */
  async index(entityType: string, entityId: string, content: string, title: string) {
    const index = await this.prisma.searchIndex.create({
      data: {
        entityType: entityType as any,
        entityId,
        title,
        content,
        tags: [],
      },
    });

    return { index };
  }

  /**
   * Obtém o histórico de buscas
   * @async
   * @method getHistory
   * @description Retorna o histórico das buscas mais recentes com informações do usuário.
   * @returns {Promise<Object>} Objeto contendo o histórico de buscas
   * @example
   * const result = await this.searchService.getHistory();
   * // Retorna: { history: [{ query, user: { name, email }, createdAt }, ...] }
   */
  async getHistory() {
    const history = await this.prisma.searchHistory.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return { history };
  }
}
