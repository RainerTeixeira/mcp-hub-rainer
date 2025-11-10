/**
 * @fileoverview Interceptor de logging para requisições HTTP
 * @description Este arquivo define um interceptor que registra informações sobre requisições
 * e respostas HTTP, incluindo IDs de requisição únicos e métricas de performance.
 * @author Rainer
 * @version 1.0.0
 */

import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

/**
 * Interceptor que registra informações sobre requisições e respostas HTTP
 * @class LoggingInterceptor
 * @description Adiciona logs estruturados para todas as requisições e respostas HTTP.
 * Gera IDs únicos para cada requisição, registra metadados da requisição,
 * calcula tempo de resposta e adiciona headers de rastreamento.
 * @implements {NestInterceptor}
 * @example
 * // O interceptor é aplicado globalmente no main.ts
 * app.useGlobalInterceptors(new LoggingInterceptor());
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  /**
   * Intercepta requisições HTTP para adicionar logging
   * @method intercept
   * @description Processa requisições HTTP adicionando logging estruturado.
   * Gera ou usa ID de requisição existente, registra dados da requisição,
   * calcula tempo de resposta e adiciona headers apropriados.
   * @param {ExecutionContext} context - Contexto de execução do NestJS
   * @param {CallHandler} next - Handler para continuar o processamento da requisição
   * @returns {Observable<any>} Observable que emite a resposta da requisição
   * @example
   * // O método é chamado automaticamente pelo NestJS para cada requisição
   * // Não é necessário chamar manualmente
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest();
    const res = ctx.getResponse();

    const requestId = req.headers['x-request-id'] || uuidv4();
    req.headers['x-request-id'] = requestId;

    const start = Date.now();

    const meta = {
      requestId,
      method: req.method,
      path: req.url,
      ip: req.ip || req.headers['x-forwarded-for'] || null,
      user: req.user ? { id: req.user.id, email: req.user.email } : null,
    };

    // Log request
    console.log(JSON.stringify({ event: 'request', ...meta }));

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - start;
          const out = {
            event: 'response',
            statusCode: res.statusCode,
            duration,
            requestId,
            method: req.method,
            path: req.url,
          };
          // set header for downstream clients
          try {
            res.setHeader && res.setHeader('x-request-id', requestId);
          } catch (e) {
            // ignore
          }
          console.log(JSON.stringify(out));
        },
      }),
    );
  }
}
