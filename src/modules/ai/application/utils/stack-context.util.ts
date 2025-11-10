/**
 * @fileoverview Utilitário para obter contexto da stack tecnológica
 * @description Este módulo fornece funções para obter e formatar informações sobre
 * a stack tecnológica configurada (NestJS, PostgreSQL, Prisma ORM) para uso em
 * análise de código e prompts de IA.
 *
 * @module stack-context.util
 * @author Rainer
 * @version 1.0.0
 * @since 1.0.0
 */

import { ConfigService } from '@nestjs/config';

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Interface que representa o contexto completo da stack tecnológica
 * @interface StackContext
 * @description Contém informações sobre a configuração da stack extraídas
 * das variáveis de ambiente.
 *
 * @property {string} [databaseUrl] - URL de conexão do banco de dados
 * @property {string} [backendUrl] - URL base da API backend
 * @property {string} [nodeEnv] - Ambiente de execução (development/production/test)
 * @property {string} [port] - Porta do servidor HTTP
 *
 * @example
 * const context = getStackContext(configService);
 * console.log(context.nodeEnv); // 'development'
 */
export interface StackContext {
  /** URL de conexão do banco de dados PostgreSQL */
  databaseUrl?: string;

  /** URL base da API backend (NestJS) */
  backendUrl?: string;

  /** Ambiente de execução (development, production, test) */
  nodeEnv?: string;

  /** Porta do servidor HTTP */
  port?: string;
}

// ============================================================================
// FUNÇÕES PÚBLICAS
// ============================================================================

/**
 * Obtém o contexto completo da stack tecnológica a partir das variáveis de ambiente
 *
 * @function getStackContext
 * @description Extrai informações sobre a stack tecnológica configurada usando
 * o ConfigService do NestJS. Esta função centraliza o acesso às variáveis de
 * ambiente relacionadas à stack.
 *
 * @param {ConfigService} config - Serviço de configuração do NestJS (obrigatório)
 * @returns {StackContext} Objeto contendo o contexto da stack
 *
 * @throws {Error} Se o ConfigService não estiver disponível
 *
 * @example
 * ```typescript
 * // Em um serviço NestJS
 * constructor(private configService: ConfigService) {}
 *
 * const context = getStackContext(this.configService);
 * // Retorna: { databaseUrl: '...', backendUrl: '...', nodeEnv: 'development', port: '5000' }
 * ```
 */
export function getStackContext(config: ConfigService): StackContext {
  if (!config) {
    throw new Error('ConfigService is required to get stack context');
  }

  return {
    databaseUrl: config.get<string>('DATABASE_URL'),
    backendUrl: config.get<string>('NEXT_PUBLIC_API_URL'),
    nodeEnv: config.get<string>('NODE_ENV'),
    port: config.get<string>('PORT'),
  };
}

/**
 * Gera uma descrição textual formatada do contexto da stack para uso em prompts de IA
 *
 * @function getStackContextDescription
 * @description Formata o contexto da stack em uma string legível e estruturada,
 * adequada para inclusão em prompts de IA. Remove informações sensíveis (credenciais)
 * da URL do banco de dados antes de incluir na descrição.
 *
 * @param {StackContext} context - Contexto da stack obtido via getStackContext()
 * @returns {string} Descrição formatada da stack tecnológica
 *
 * @example
 * ```typescript
 * const context = getStackContext(configService);
 * const description = getStackContextDescription(context);
 * // Retorna:
 * // "Stack Tecnológica:
 * //  - Backend: NestJS (http://localhost:5000)
 * //  - Ambiente: development
 * //  - Porta: 5000
 * //  - Banco de Dados: PostgreSQL via Prisma ORM
 * //    - URL: postgresql://***:***@localhost:5432/rainers_mcp_hub?schema=public"
 * ```
 */
export function getStackContextDescription(context: StackContext): string {
  const parts: string[] = [];

  // Cabeçalho da descrição
  parts.push('Stack Tecnológica:');

  // Informações do Backend
  parts.push(`- Backend: NestJS${context.backendUrl ? ` (${context.backendUrl})` : ''}`);

  // Ambiente de execução
  parts.push(`- Ambiente: ${context.nodeEnv || 'development'}`);

  // Porta do servidor (se configurada)
  if (context.port) {
    parts.push(`- Porta: ${context.port}`);
  }

  // Informações do Banco de Dados
  if (context.databaseUrl) {
    parts.push('- Banco de Dados: PostgreSQL via Prisma ORM');

    // Remove credenciais da URL para segurança (exibe apenas estrutura)
    const sanitizedUrl = context.databaseUrl.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
    parts.push(`  - URL: ${sanitizedUrl}`);
  }

  return parts.join('\n');
}
