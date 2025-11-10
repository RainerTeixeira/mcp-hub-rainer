import { Test, TestingModule } from '@nestjs/testing';
import { SearchService } from '../../../../src/modules/search/application/services/search.service';
import { PrismaService } from '../../../../src/common/prisma/prisma.service';

describe('SearchService', () => {
  let service: SearchService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchService,
        {
          provide: PrismaService,
          useValue: {
            user: { findMany: jest.fn() },
            workflow: { findMany: jest.fn() },
            searchIndex: { create: jest.fn() },
            searchHistory: { findMany: jest.fn() },
          },
        },
      ],
    }).compile();

    service = module.get<SearchService>(SearchService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  it('deve buscar conteúdo', async () => {
    jest.spyOn(prisma.user, 'findMany').mockResolvedValue([]);
    jest.spyOn(prisma.workflow, 'findMany').mockResolvedValue([]);

    const result = await service.search('test');

    expect(result).toHaveProperty('query', 'test');
    expect(result).toHaveProperty('results');
    expect(result).toHaveProperty('total', 0);
  });

  it('deve buscar por tipo USER', async () => {
    jest.spyOn(prisma.user, 'findMany').mockResolvedValue([
      {
        id: '1',
        name: 'Test',
        email: 'test@test.com',
        role: 'USER',
      } as any,
    ]);
    jest.spyOn(prisma.workflow, 'findMany').mockResolvedValue([]);

    const result = await service.search('test', 'USER');

    expect(result.results).toHaveProperty('users');
    expect(result.results.users).toHaveLength(1);
  });

  it('deve buscar por tipo WORKFLOW', async () => {
    jest.spyOn(prisma.user, 'findMany').mockResolvedValue([]);
    jest.spyOn(prisma.workflow, 'findMany').mockResolvedValue([
      {
        id: '1',
        title: 'Test Workflow',
        type: 'APPROVAL',
        status: 'PENDING',
        createdById: '1',
        description: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any,
    ]);

    const result = await service.search('test', 'WORKFLOW');

    expect(result.results).toHaveProperty('workflows');
    expect(result.results.workflows).toHaveLength(1);
  });

  it('deve indexar conteúdo', async () => {
    jest.spyOn(prisma.searchIndex, 'create').mockResolvedValue({
      id: '1',
      entityType: 'WORKFLOW',
      entityId: '123',
      title: 'Test',
      content: 'Content',
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const result = await service.index('WORKFLOW', '123', 'Content', 'Test');

    expect(result).toHaveProperty('index');
    expect(result.index.title).toBe('Test');
  });

  it('deve retornar histórico', async () => {
    jest
      .spyOn(prisma.searchHistory, 'findMany')
      .mockResolvedValue([
        { id: '1', query: 'test', userId: '1', createdAt: new Date(), user: null },
      ] as any);

    const result = await service.getHistory();

    expect(result).toHaveProperty('history');
    expect(Array.isArray(result.history)).toBe(true);
  });
});
