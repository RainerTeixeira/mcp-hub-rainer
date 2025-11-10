import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from '../../../../src/modules/health/application/services/health.service';
import { PrismaService } from '../../../../src/common/prisma/prisma.service';

describe('HealthService', () => {
  let service: HealthService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  it('deve retornar status up quando banco está conectado', async () => {
    jest.spyOn(prisma, '$queryRaw').mockResolvedValue([{ '?column?': 1 }]);

    const result = await service.check();

    expect(result.status).toBe('up');
    expect(result.database).toBe('connected');
  });

  it('deve retornar status down quando banco não está conectado', async () => {
    jest.spyOn(prisma, '$queryRaw').mockRejectedValue(new Error('Connection failed'));

    const result = await service.check();

    expect(result.status).toBe('down');
    expect(result.database).toBe('disconnected');
  });

  it('deve incluir timestamp ISO', async () => {
    jest.spyOn(prisma, '$queryRaw').mockResolvedValue([{ '?column?': 1 }]);

    const result = await service.check();

    expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
});
