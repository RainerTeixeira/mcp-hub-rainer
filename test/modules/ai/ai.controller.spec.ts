import { Test, TestingModule } from '@nestjs/testing';
import { AiController } from '../../../src/modules/ai/infrastructure/controllers/ai.controller';
import { AiAnalysisService } from '../../../src/modules/ai/application/services/ai-analysis.service';
import { AiSessionService } from '../../../src/modules/ai/application/services/ai-session.service';
import { FrontendAnalysisService } from '../../../src/modules/ai/application/services/frontend-analysis.service';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../src/common/prisma/prisma.service';

describe('AiController', () => {
  let controller: AiController;
  let service: AiAnalysisService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [
        {
          provide: AiAnalysisService,
          useValue: {
            analyzeCode: jest.fn().mockResolvedValue({
              id: '123',
              metrics: [
                {
                  id: 'm1',
                  name: 'lines',
                  value: 10,
                  description: 'Number of lines',
                  type: 'basic',
                  createdAt: new Date(),
                },
                {
                  id: 'm2',
                  name: 'complexity',
                  value: 1,
                  description: 'low',
                  type: 'basic',
                  createdAt: new Date(),
                },
              ],
              suggestions: ['Suggestion 1'],
              createdAt: new Date(),
            }),
            getMetrics: jest.fn().mockResolvedValue({
              metrics: [],
              totalAnalyses: 0,
              languages: {},
              averageComplexity: 'low',
            }),
            refactorCode: jest.fn().mockResolvedValue('refactored code'),
            execCommand: jest.fn().mockResolvedValue('command output'),
          },
        },
        {
          provide: AiSessionService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: FrontendAnalysisService,
          useValue: {
            analyzeFrontend: jest.fn().mockResolvedValue({
              consoleErrors: [],
              accessibilityIssues: [],
              performance: {
                loadTime: 1000,
                domContentLoaded: 500,
              },
              brokenElements: [],
              errorCount: 0,
              warningCount: 0,
              url: 'http://localhost:3000',
              analyzedAt: new Date(),
            }),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => defaultValue),
          },
        },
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
      ],
    }).compile();

    controller = module.get<AiController>(AiController);
    service = module.get<AiAnalysisService>(AiAnalysisService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar analyzeCode do service', async () => {
    const expectedResult = {
      id: '123',
      metrics: [
        {
          id: 'm1',
          name: 'lines',
          value: 10,
          description: 'Number of lines',
          type: 'basic',
          createdAt: new Date(),
        },
        {
          id: 'm2',
          name: 'complexity',
          value: 1,
          description: 'low',
          type: 'basic',
          createdAt: new Date(),
        },
      ],
      suggestions: ['Suggestion 1'],
      createdAt: new Date(),
    };

    jest.spyOn(service, 'analyzeCode').mockResolvedValue(expectedResult);

    // Simular request com usuário autenticado no controller
    const req: any = { user: { id: 'user-1' } };

    const result = await controller.analyzeCode(
      { code: 'test code', language: 'javascript' },
      req as any,
    );

    // O método analyzeCode aceita parâmetros opcionais: filePath e focus
    expect(service.analyzeCode).toHaveBeenCalledWith(
      'test code',
      'javascript',
      'user-1',
      undefined, // filePath
      'all', // focus (valor padrão)
    );
    // O controller retorna { ...result, analysis: result }
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('analysis');
    expect(result.analysis).toMatchObject(expectedResult);
  });

  it('deve chamar getMetrics do service', async () => {
    const expectedResult = { metrics: [] };
    const mockReq = { query: { limit: '5' } };

    jest.spyOn(service, 'getMetrics').mockResolvedValue(expectedResult);

    const result = await controller.getMetrics(mockReq);

    expect(service.getMetrics).toHaveBeenCalledWith(5);
    expect(result).toEqual(expectedResult);
    expect(Array.isArray(result.metrics)).toBe(true);
  });
});
