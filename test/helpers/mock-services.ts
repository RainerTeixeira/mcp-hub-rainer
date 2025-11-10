import { UserRole } from '@prisma/client';

/**
 * Mock do ConfigService para testes
 * Retorna valores padrão para todas as variáveis de ambiente necessárias
 */
export const mockedConfigService = {
  get: jest.fn((key: string, defaultValue?: any) => {
    const envMap: Record<string, any> = {
      // Ambiente
      NODE_ENV: 'test',
      PORT: 5000,
      HOST: '0.0.0.0',
      LOG_LEVEL: 'debug',

      // API
      API_PREFIX: 'api',

      // Database (usa o mesmo banco de produção)
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/rainers_mcp_hub?schema=public',

      // Autenticação
      JWT_SECRET: 'test-jwt-secret',
      JWT_EXPIRES_IN: '24h',
      JWT_REFRESH_EXPIRES_IN: '7d',
      JWT_REFRESH_SECRET: 'test-refresh-secret',

      // CORS
      CORS_ORIGIN: '*',
      CORS_CREDENTIALS: true,

      // Swagger
      SWAGGER_TITLE: "Rainer's MCP Knowledge Hub - Test",
      SWAGGER_DESCRIPTION: 'API for knowledge and workflow management - Test',
      SWAGGER_VERSION: '1.0',

      // Throttle
      THROTTLE_TTL: 60000,
      THROTTLE_LIMIT: 100,

      // Performance
      PERFORMANCE_SLOW_THRESHOLD: 1000,

      // Command Execution
      COMMAND_TIMEOUT: 60000,

      // AI Metrics (garantir que seja número, não string)
      AI_METRICS_DEFAULT_LIMIT: 10 as number,

      // MCP
      NEXT_PUBLIC_API_URL: 'http://localhost:5000',
      PROJECT_ROOT: process.cwd(),
    };

    return envMap[key] ?? defaultValue ?? null;
  }),
};

export const mockedJwtService = {
  signAsync: jest.fn().mockResolvedValue('mocked-token'),
  verifyAsync: jest.fn().mockResolvedValue({ sub: '1', email: 'test@test.com', role: 'USER' }),
};

const mockDate = new Date();

export const mockUserData = {
  id: '1',
  email: 'test@test.com',
  name: 'Test User',
  password: 'hashedPassword',
  role: UserRole.USER,
  isActive: true,
  emailVerified: true,
  lastLogin: mockDate,
  createdAt: mockDate,
  updatedAt: mockDate,
  deletedAt: null,
  refreshToken: null,
};

export const mockedPrismaService = {
  user: {
    findUnique: jest.fn().mockResolvedValue(mockUserData),
    findFirst: jest.fn().mockResolvedValue(mockUserData),
    create: jest.fn().mockResolvedValue(mockUserData),
    update: jest.fn().mockResolvedValue(mockUserData),
    delete: jest.fn().mockResolvedValue(mockUserData),
  },
  $transaction: jest.fn().mockImplementation((callback) => callback(mockedPrismaService)),
};
