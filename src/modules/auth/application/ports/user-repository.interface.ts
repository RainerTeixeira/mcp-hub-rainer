/**
 * @fileoverview Interface do repositório de usuários
 * @description Este arquivo define a interface para operações de repositório de usuários,
 * seguindo os princípios de Clean Architecture e Dependency Inversion.
 * @author Rainer
 * @version 1.0.0
 */

import { UserEntity } from '../../domain/entities/user.entity';

/**
 * Interface para repositório de usuários
 * @interface UserRepositoryInterface
 * @description Define os contratos para operações de persistência de usuários.
 * Implementa o padrão Repository para abstrair o acesso a dados.
 * Permite diferentes implementações (Prisma, TypeORM, etc.) sem afetar a lógica de negócio.
 * @example
 * // Implementação com Prisma
 * class UserRepository implements UserRepositoryInterface {
 *   async findByEmail(email: string) {
 *     return await this.prisma.user.findUnique({ where: { email } });
 *   }
 * }
 */
export interface UserRepositoryInterface {
  /**
   * Busca usuário por email
   * @method findByEmail
   * @description Localiza um usuário através do seu endereço de email.
   * Retorna dados completos incluindo senha para autenticação.
   * @param {string} email - Email do usuário a ser localizado
   * @returns {Promise<(UserEntity & { password?: string }) | null>} Usuário encontrado com senha opcional ou null
   * @example
   * const user = await repository.findByEmail("user@example.com");
   * if (user && user.password) {
   *   // Verificar senha para autenticação
   * }
   */
  findByEmail(email: string): Promise<(UserEntity & { password?: string }) | null>;

  /**
   * Busca usuário por ID
   * @method findById
   * @description Localiza um usuário através do seu identificador único.
   * Retorna dados do usuário sem informações sensíveis como senha.
   * @param {string} id - ID único do usuário
   * @returns {Promise<UserEntity | null>} Usuário encontrado ou null se não existir
   * @example
   * const user = await repository.findById("user-123");
   * if (user) {
   *   console.log(`Usuário: ${user.name}`);
   * }
   */
  findById(id: string): Promise<UserEntity | null>;

  /**
   * Cria novo usuário
   * @method create
   * @description Cria um novo usuário no sistema com os dados fornecidos.
   * A senha deve ser fornecida já criptografada.
   * @param {Object} data - Dados do novo usuário
   * @param {string} data.email - Email único do usuário
   * @param {string} data.name - Nome completo do usuário
   * @param {string} data.password - Senha criptografada do usuário
   * @returns {Promise<UserEntity>} Usuário criado sem dados sensíveis
   * @example
   * const newUser = await repository.create({
   *   email: "novo@email.com",
   *   name: "Novo Usuário",
   *   password: "hashedPassword123"
   * });
   */
  create(data: { email: string; name: string; password: string }): Promise<UserEntity>;
}
