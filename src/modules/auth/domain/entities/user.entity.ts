/**
 * @fileoverview Entidade de domínio de Usuário
 * @description Define a estrutura da entidade `UserEntity`, representando o usuário no domínio
 * da aplicação com propriedades essenciais e um método de fábrica para conversão a partir do
 * retorno do Prisma.
 * @author Rainer
 * @version 1.0.0
 */
import { UserRole } from '@prisma/client';

/**
 * Entidade de Usuário
 * @class UserEntity
 * @description Representa o usuário no domínio da aplicação, incluindo informações de identificação,
 * autenticação e auditoria. Esta entidade é utilizada em serviços e casos de uso que operam no domínio.
 * @example
 * const user = new UserEntity(
 *   'uuid-123',
 *   'user@example.com',
 *   'Nome do Usuário',
 *   'USER',
 *   true,
 *   new Date(),
 *   new Date(),
 *   'hashed-password'
 * );
 */
export class UserEntity {
  /**
   * Constrói uma nova instância de `UserEntity`
   * @constructor
   * @param {string} id - Identificador único do usuário
   * @param {string} email - Email do usuário
   * @param {string|null} name - Nome do usuário (pode ser nulo)
   * @param {UserRole} role - Papel do usuário (ex.: USER, ADMIN)
   * @param {boolean} isActive - Indica se o usuário está ativo
   * @param {Date} createdAt - Data de criação do usuário
   * @param {Date} updatedAt - Data de última atualização do usuário
   * @param {string} [password] - Hash da senha do usuário (opcional)
   */
  constructor(
    public id: string,
    public email: string,
    public name: string | null,
    public role: UserRole,
    public isActive: boolean,
    public createdAt: Date,
    public updatedAt: Date,
    public password?: string,
  ) {}

  /**
   * Cria uma instância de `UserEntity` a partir de um objeto retornado pelo Prisma
   * @static
   * @method fromPrisma
   * @param {any} data - Objeto de usuário retornado pelo Prisma
   * @returns {UserEntity} Instância populada da entidade de usuário
   * @example
   * const prismaUser = await prisma.user.findUnique({ where: { id } });
   * const user = UserEntity.fromPrisma(prismaUser);
   */
  static fromPrisma(data: any): UserEntity {
    return new UserEntity(
      data.id,
      data.email,
      data.name,
      data.role,
      data.isActive,
      data.createdAt,
      data.updatedAt,
      data.password,
    );
  }
}
