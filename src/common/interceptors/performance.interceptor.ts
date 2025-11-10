/**
 * Interceptor para monitoramento de performance
 * @module common/interceptors/performance
 */

import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * Interceptor que monitora tempo de resposta e adiciona headers de métricas
 */
@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  constructor(private readonly configService: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const startTime = Date.now();

    // Adiciona header com timestamp de início
    if (typeof (response as any).header === 'function') {
      // Fastify reply
      (response as any).header('X-Request-Start-Time', String(startTime));
    } else if (typeof (response as any).setHeader === 'function') {
      // Express response
      (response as any).setHeader('X-Request-Start-Time', String(startTime));
    }

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        const { method, url } = request;

        // Adiciona header com duração da requisição
        if (typeof (response as any).header === 'function') {
          (response as any).header('X-Response-Time', `${duration}ms`);
        } else if (typeof (response as any).setHeader === 'function') {
          (response as any).setHeader('X-Response-Time', `${duration}ms`);
        }

        // Log de performance (apenas para requisições lentas em produção)
        const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
        const slowThreshold = this.configService.get<number>('PERFORMANCE_SLOW_THRESHOLD', 1000);
        if (nodeEnv === 'production' && duration > slowThreshold) {
          // eslint-disable-next-line no-console
          console.warn(`Slow request: ${method} ${url} took ${duration}ms`);
        }
      }),
    );
  }
}
