import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Módulo global do Prisma para acesso ao banco de dados
 * @class PrismaModule
 * @description Módulo global que fornece o PrismaService para toda a aplicação.
 * Configura o Prisma com a DATABASE_URL do ConfigService.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
