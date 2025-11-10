/**
 * @fileoverview Filtro global para tratamento de exceções HTTP
 * @description Este arquivo define um filtro que captura e formata todas as exceções HTTP
 * da aplicação, fornecendo respostas padronizadas e logging estruturado.
 * @author Rainer
 * @version 1.0.0
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

/**
 * Filtro que captura e formata todas as exceções HTTP
 * @class AllExceptionsFilter
 * @description Padroniza o formato de resposta para erros e exceções na aplicação.
 * Captura tanto exceções HTTP quanto erros internos, fornecendo logging detalhado
 * e respostas consistentes para o cliente.
 * @implements {ExceptionFilter}
 * @example
 * // O filtro é aplicado globalmente no main.ts
 * app.useGlobalFilters(new AllExceptionsFilter());
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /**
   * Logger para registrar exceções
   * @private
   * @readonly
   * @type {Logger}
   */
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Captura e processa exceções
   * @method catch
   * @description Processa exceções capturadas, determina o status HTTP apropriado,
   * formata a resposta de erro e registra a exceção nos logs.
   * @param {unknown} exception - A exceção capturada (pode ser HttpException ou Error genérico)
   * @param {ArgumentsHost} host - Contexto de argumentos do NestJS para acessar request/response
   * @returns {void} Não retorna valor, envia resposta diretamente
   * @example
   * // O método é chamado automaticamente pelo NestJS quando uma exceção ocorre
   * // Não é necessário chamar manualmente
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? (exception as HttpException).getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = isHttpException
      ? (exception as HttpException).getResponse()
      : { message: 'Internal server error' };

    const body = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request?.url || null,
      error: typeof errorResponse === 'object' ? errorResponse : { message: String(errorResponse) },
    };

    // Log the exception with context and stack when available
    if (exception instanceof Error) {
      this.logger.error(
        `${request?.method || 'N/A'} ${request?.url || 'N/A'} - ${exception.message}`,
        exception.stack,
      );
    } else {
      this.logger.error(
        `${request?.method || 'N/A'} ${request?.url || 'N/A'} - ${JSON.stringify(exception)}`,
      );
    }

    // Fastify reply: usar .status().send() ao invés de .json()
    if (typeof response.status === 'function' && typeof response.send === 'function') {
      response.status(status).send(body);
      return;
    }

    // Fallback para adapters diferentes
    response.status(status).json?.(body);
  }
}
