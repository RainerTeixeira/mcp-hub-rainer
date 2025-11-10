import { Test, TestingModule } from '@nestjs/testing';
import { SearchController } from '../../../src/modules/search/infrastructure/controllers/search.controller';
import { SearchService } from '../../../src/modules/search/application/services/search.service';

describe('SearchController', () => {
  let controller: SearchController;
  let service: SearchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SearchController],
      providers: [
        {
          provide: SearchService,
          useValue: {
            search: jest.fn(),
            index: jest.fn(),
            getHistory: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<SearchController>(SearchController);
    service = module.get<SearchService>(SearchService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar search do service', async () => {
    const expectedResult = {
      query: 'test',
      results: { users: [], workflows: [] },
      total: 0,
    };

    jest.spyOn(service, 'search').mockResolvedValue(expectedResult);

    const result = await controller.search({ query: 'test' });

    expect(service.search).toHaveBeenCalledWith('test', undefined);
    expect(result).toEqual(expectedResult);
  });

  it('deve chamar getHistory do service', async () => {
    const expectedResult = { history: [] };
    jest.spyOn(service, 'getHistory').mockResolvedValue(expectedResult);

    const result = await controller.getHistory();

    expect(service.getHistory).toHaveBeenCalled();
    expect(result).toHaveProperty('history');
    expect(Array.isArray(result.history)).toBe(true);
  });
});
