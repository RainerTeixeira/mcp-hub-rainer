/**
 * @fileoverview Serviço de conexão com o banco de dados via Prisma ORM
 * @description Este arquivo define o serviço que gerencia a conexão com o banco de dados
 * usando o Prisma ORM, implementando os hooks de ciclo de vida do NestJS.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

/**
 * Serviço que gerencia a conexão com o banco de dados
 * @class PrismaService
 * @description Estende o cliente Prisma e gerencia o ciclo de vida da conexão com o banco de dados.
 * Implementa os interfaces OnModuleInit e OnModuleDestroy para conectar e desconectar
 * automaticamente quando o módulo é inicializado e destruído.
 * @extends {PrismaClient}
 * @implements {OnModuleInit}
 * @implements {OnModuleDestroy}
 * @example
 * // Injetar o serviço em outros serviços
 * constructor(private prisma: PrismaService) {}
 *
 * // Usar para operações de banco de dados
 * const users = await this.prisma.user.findMany();
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly configService: ConfigService) {
    const databaseUrl = configService.get<string>('DATABASE_URL');
    super({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
    });
  }

  /**
   * Inicializa a conexão com o banco de dados
   * @async
   * @method onModuleInit
   * @description Conecta ao banco de dados quando o módulo é inicializado.
   * Este método é chamado automaticamente pelo NestJS durante a inicialização.
   * @returns {Promise<void>} Não retorna valor
   * @throws {Error} Pode lançar erro se a conexão com o banco falhar
   */
  async onModuleInit() {
    await this.$connect();
  }

  /**
   * Fecha a conexão com o banco de dados quando o aplicativo é encerrado
   * @async
   * @method onModuleDestroy
   * @description Desconecta do banco de dados quando o módulo é destruído.
   * Este método é chamado automaticamente pelo NestJS durante o encerramento.
   * @returns {Promise<void>} Não retorna valor
   * @throws {Error} Pode lançar erro se houver problema ao desconectar
   */
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
