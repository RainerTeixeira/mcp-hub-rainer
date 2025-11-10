import { ConfigModule } from '@nestjs/config';
import * as path from 'path';

// Usa o mesmo .env da raiz do projeto (não mais .test.env)
const envFilePath = path.resolve(__dirname, '../../.env');

export const TestConfigModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath,
});

// Exporta as variáveis de ambiente para uso em testes
// IMPORTANTE: Usa o mesmo banco de dados de produção
export const testEnv = {
  NODE_ENV: process.env.NODE_ENV || 'test',
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public',
  JWT_SECRET: process.env.JWT_SECRET || 'test-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  // IA: Sistema usa IA do Cursor IDE (sem necessidade de configuração)
  UPLOAD_DIR: process.env.UPLOAD_DIR || './test-uploads',
  MAX_FILE_SIZE: process.env.MAX_FILE_SIZE || '10485760', // 10MB
  PORT: process.env.PORT || '5000',
  API_PREFIX: process.env.API_PREFIX || 'api',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  CORS_CREDENTIALS: process.env.CORS_CREDENTIALS || 'true',
  THROTTLE_TTL: process.env.THROTTLE_TTL || '60000',
  THROTTLE_LIMIT: process.env.THROTTLE_LIMIT || '100',
  PERFORMANCE_SLOW_THRESHOLD: process.env.PERFORMANCE_SLOW_THRESHOLD || '1000',
  COMMAND_TIMEOUT: process.env.COMMAND_TIMEOUT || '60000',
  AI_METRICS_DEFAULT_LIMIT: process.env.AI_METRICS_DEFAULT_LIMIT || '10',
};

// Configuração do banco de dados em memória para testes
export const testDatabaseConfig = {
  type: 'sqlite',
  database: ':memory:',
  dropSchema: true,
  entities: ['src/**/*.entity{.ts,.js}'],
  synchronize: true,
  logging: false,
  keepConnectionAlive: true,
};

// Configuração de autenticação para testes
export const testAuthConfig = {
  secret: testEnv.JWT_SECRET,
  signOptions: { expiresIn: testEnv.JWT_EXPIRES_IN },
};

// Configuração de upload para testes
export const testUploadConfig = {
  dest: testEnv.UPLOAD_DIR,
  limits: { fileSize: parseInt(testEnv.MAX_FILE_SIZE, 10) },
};

// Configuração de cache para testes
export const testCacheConfig = {
  ttl: 5, // 5 segundos
  max: 10, // 10 itens no máximo
};

// Configuração de fila para testes
export const testQueueConfig = {
  redis: {
    host: 'localhost',
    port: 6379,
  },
  defaultJobOptions: {
    removeOnComplete: true,
    removeOnFail: true,
  },
};
