import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../src/common/prisma/prisma.module';
import { AuthModule } from '../src/modules/auth/auth.module';
import { UsersModule } from '../src/modules/users/users.module';
import { AiModule } from '../src/modules/ai/ai.module';
import { WorkflowsModule } from '../src/modules/workflows/workflows.module';
import { SearchModule } from '../src/modules/search/search.module';
import { HealthModule } from '../src/modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env', // Usa o mesmo .env da raiz do projeto
      ignoreEnvFile: false,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    AiModule,
    WorkflowsModule,
    SearchModule,
    HealthModule,
  ],
  providers: [],
})
export class TestModule {}
