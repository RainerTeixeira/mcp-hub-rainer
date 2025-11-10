import { Test, TestingModule } from '@nestjs/testing';
import { AiAnalysisService } from '../../src/modules/ai/application/services/ai-analysis.service';

export const createMockAiAnalysisService = () => {
  return {
    analyzeCode: jest.fn().mockImplementation((code, language, userId) => {
      if (!code || !language) {
        throw new Error('Código e linguagem são obrigatórios');
      }

      return Promise.resolve({
        id: 'test-analysis-id',
        content: code,
        language,
        metrics: {
          lines: code.split('\n').length,
          complexity: 'medium',
        },
        suggestions: {
          improvements: [
            'Considere adicionar tratamento de erros',
            'Documente as funções principais',
          ],
        },
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }),

    getMetrics: jest.fn().mockResolvedValue({
      totalAnalyses: 10,
      languages: { javascript: 5, typescript: 5 },
      averageComplexity: 'medium',
    }),
  };
};

export const getAiAnalysisTestingModule = async () => {
  const moduleFixture = await Test.createTestingModule({
    providers: [
      {
        provide: AiAnalysisService,
        useValue: createMockAiAnalysisService(),
      },
    ],
  }).compile();

  return moduleFixture;
};
