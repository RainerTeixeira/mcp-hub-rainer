/**
 * @fileoverview Serviço de gerenciamento de sessões de IA
 * @description Este arquivo define o serviço responsável pelo CRUD de sessões de IA,
 * incluindo criação, busca, atualização e remoção de sessões.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { CreateSessionDto } from '../dto/create-session.dto';
import { UpdateSessionDto } from '../dto/update-session.dto';
import { randomUUID } from 'crypto';

/**
 * Serviço responsável pelo gerenciamento de sessões de IA
 * @class AiSessionService
 * @description Gerencia operações CRUD de sessões de IA, incluindo criação,
 * busca, atualização e remoção de sessões, bem como configurações específicas
 * de modelos e provedores de IA.
 * @example
 * // Injetar o serviço
 * constructor(private aiSessionService: AiSessionService) {}
 *
 * // Usar para criar sessão
 * const session = await this.aiSessionService.create(createSessionDto);
 */
@Injectable()
export class AiSessionService {
  /**
   * Logger para registrar eventos do serviço
   * @private
   * @readonly
   */
  private readonly logger = new Logger(AiSessionService.name);

  /**
   * Construtor do AiSessionService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria uma nova sessão de IA
   * @async
   * @method create
   * @description Cria uma nova sessão de IA com as configurações fornecidas.
   * @param {CreateSessionDto} createSessionDto - Dados para criar a sessão
   * @returns {Promise<Object>} Dados da sessão criada
   * @throws {BadRequestException} Quando os dados são inválidos
   * @example
   * const session = await this.aiSessionService.create({
   *   name: 'Sessão de Análise',
   *   model: 'gpt-4',
   *   provider: 'openai'
   * });
   */
  async create(createSessionDto: CreateSessionDto) {
    try {
      const session = await this.prisma.ai_sessions.create({
        data: {
          id: randomUUID(),
          name: createSessionDto.name,
          description: createSessionDto.description,
          model: createSessionDto.model,
          provider: createSessionDto.provider,
          temperature: createSessionDto.temperature ?? 0.7,
          maxTokens: createSessionDto.maxTokens ?? 4096,
          systemPrompt: createSessionDto.systemPrompt,
          isActive: createSessionDto.isActive ?? true,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`AI Session created: ${session.id}`);
      return session;
    } catch (error) {
      this.logger.error(`Failed to create AI session: ${(error as any).message}`);
      // Se for erro de validação Prisma, retornar 400
      if (
        (error as any).code === 'P2002' ||
        (error as any).name === 'PrismaClientValidationError'
      ) {
        throw new BadRequestException('Dados inválidos para criar sessão de IA');
      }
      throw error;
    }
  }

  /**
   * Busca todas as sessões de IA
   * @async
   * @method findAll
   * @description Retorna todas as sessões de IA, com opção de filtrar por provedor.
   * @param {string} [provider] - Provedor opcional para filtrar as sessões
   * @returns {Promise<Array>} Lista de sessões de IA ordenadas por data de criação
   * @example
   * // Buscar todas as sessões
   * const sessions = await this.aiSessionService.findAll();
   *
   * // Buscar sessões de um provedor específico
   * const openaiSessions = await this.aiSessionService.findAll('openai');
   */
  async findAll(provider?: string) {
    try {
      const where: any = {};
      if (provider) {
        where.provider = provider;
      }

      const sessions = await this.prisma.ai_sessions.findMany({
        where,
        orderBy: { createdAt: 'desc' as const },
      });

      this.logger.debug(`Retrieved ${sessions.length} AI sessions`);
      return sessions;
    } catch (error) {
      this.logger.error(`Failed to fetch AI sessions: ${(error as any).message}`);
      throw error;
    }
  }

  /**
   * Busca uma sessão de IA específica por ID
   * @async
   * @method findOne
   * @description Retorna uma sessão de IA específica incluindo suas mensagens mais recentes.
   * @param {string} id - ID único da sessão
   * @returns {Promise<Object>} Dados da sessão com mensagens incluídas
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * const session = await this.aiSessionService.findOne('uuid-da-sessao');
   */
  async findOne(id: string) {
    try {
      const session = await this.prisma.ai_sessions.findUnique({
        where: { id },
        include: {
          ai_messages: {
            orderBy: { createdAt: 'desc' as const },
            take: 10,
          },
        },
      });

      if (!session) {
        throw new NotFoundException(`AI Session with ID ${id} not found`);
      }

      this.logger.debug(`Retrieved AI session: ${id}`);
      return session;
    } catch (error) {
      this.logger.error(`Failed to fetch AI session ${id}: ${(error as any).message}`);
      throw error;
    }
  }

  /**
   * Atualiza uma sessão de IA existente
   * @async
   * @method update
   * @description Atualiza os dados de uma sessão de IA específica.
   * @param {string} id - ID único da sessão a ser atualizada
   * @param {UpdateSessionDto} updateSessionDto - Dados para atualizar a sessão
   * @returns {Promise<Object>} Dados da sessão atualizada
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * const updatedSession = await this.aiSessionService.update('uuid-da-sessao', {
   *   name: 'Novo Nome',
   *   temperature: 0.8
   * });
   */
  async update(id: string, updateSessionDto: UpdateSessionDto) {
    try {
      const session = await this.prisma.ai_sessions.upsert({
        where: { id },
        update: {
          ...updateSessionDto,
          updatedAt: new Date(),
        },
        create: {
          id,
          name: updateSessionDto.name || 'New Session',
          description: updateSessionDto.description,
          model: (updateSessionDto as any).model || 'gpt-4',
          provider: (updateSessionDto as any).provider || 'OPENAI',
          temperature: updateSessionDto.temperature ?? 0.7,
          maxTokens: updateSessionDto.maxTokens ?? 4096,
          systemPrompt: updateSessionDto.systemPrompt,
          isActive: updateSessionDto.isActive ?? true,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`AI Session upserted: ${id}`);
      return session;
    } catch (error) {
      this.logger.error(`Failed to update AI session ${id}: ${(error as any).message}`);
      throw error;
    }
  }

  /**
   * Remove uma sessão de IA
   * @async
   * @method remove
   * @description Remove permanentemente uma sessão de IA do sistema.
   * @param {string} id - ID único da sessão a ser removida
   * @returns {Promise<Object>} Mensagem de confirmação da remoção
   * @throws {NotFoundException} Quando a sessão não é encontrada
   * @example
   * const result = await this.aiSessionService.remove('uuid-da-sessao');
   * // Retorna: { message: 'AI Session deleted successfully', id: 'uuid-da-sessao' }
   */
  async remove(id: string) {
    try {
      await this.findOne(id);

      await this.prisma.ai_sessions.delete({
        where: { id },
      });

      this.logger.log(`AI Session deleted: ${id}`);
      return { message: 'AI Session deleted successfully', id };
    } catch (error) {
      this.logger.error(`Failed to delete AI session ${id}: ${(error as any).message}`);
      throw error;
    }
  }
}
