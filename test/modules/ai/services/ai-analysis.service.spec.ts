import { Test, TestingModule } from '@nestjs/testing';
import { AiAnalysisService } from '../../../../src/modules/ai/application/services/ai-analysis.service';
import { PrismaService } from '../../../../src/common/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { mockedConfigService } from '../../../helpers/mock-services';

describe('AiAnalysisService', () => {
  let service: AiAnalysisService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiAnalysisService,
        {
          provide: PrismaService,
          useValue: {
            codeAnalysis: {
              create: jest.fn(),
            },
            metric: {
              findMany: jest.fn(),
            },
          },
        },
        {
          provide: ConfigService,
          useValue: mockedConfigService,
        },
      ],
    }).compile();

    service = module.get<AiAnalysisService>(AiAnalysisService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  it('deve analisar código', async () => {
    const mockAnalysis = {
      id: '123',
      content: 'test code',
      language: 'javascript',
      suggestions: ['ok'],
      userId: 'user-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockMetrics = [
      {
        id: 'm1',
        name: 'lines',
        value: 10,
        description: 'Number of lines of code',
        type: 'basic',
        createdAt: new Date(),
        codeAnalysisId: '123',
      },
      {
        id: 'm2',
        name: 'complexity',
        value: 1,
        description: 'low',
        type: 'basic',
        createdAt: new Date(),
        codeAnalysisId: '123',
      },
    ];

    // Mock do create retorna a análise criada
    const createSpy = jest
      .spyOn(prisma.codeAnalysis, 'create')
      .mockResolvedValue(mockAnalysis as any);

    // Mock findMany para retornar métricas após criação (chamado duas vezes:
    // uma no callExternalAI e outra após criar a análise)
    const findManySpy = jest
      .spyOn((prisma as any).metric, 'findMany')
      .mockResolvedValue(mockMetrics);

    const result = await service.analyzeCode('test code', 'javascript', 'user-1');

    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('metrics');
    expect(result).toHaveProperty('suggestions');
    expect(result).toHaveProperty('createdAt');
    expect(Array.isArray(result.metrics)).toBe(true);
    expect(result.id).toBe('123');
    expect(createSpy).toHaveBeenCalled();
    expect(findManySpy).toHaveBeenCalled();
  });

  it('deve obter métricas', async () => {
    jest.spyOn((prisma as any).metric, 'findMany').mockResolvedValue([
      {
        id: '1',
        name: 'test',
        value: 10,
        description: null,
        type: 'basic',
        createdAt: new Date(),
      },
    ] as any);

    const result = await service.getMetrics();

    expect(result).toHaveProperty('metrics');
    expect(Array.isArray(result.metrics)).toBe(true);
  });
});
