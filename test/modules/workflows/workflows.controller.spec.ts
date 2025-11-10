import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowsController } from '../../../src/modules/workflows/infrastructure/controllers/workflows.controller';
import { WorkflowsService } from '../../../src/modules/workflows/application/services/workflows.service';

describe('WorkflowsController', () => {
  let controller: WorkflowsController;
  let service: WorkflowsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowsController],
      providers: [
        {
          provide: WorkflowsService,
          useValue: {
            list: jest.fn(),
            create: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<WorkflowsController>(WorkflowsController);
    service = module.get<WorkflowsService>(WorkflowsService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar list do service', async () => {
    const expectedResult = { workflows: [] };
    jest.spyOn(service, 'list').mockResolvedValue(expectedResult);

    const result = await controller.list();

    expect(service.list).toHaveBeenCalled();
    // Controller extrai workflows do objeto retornado pelo service
    expect(Array.isArray(result)).toBe(true);
  });

  it('deve chamar create do service', async () => {
    const expectedResult = { workflow: { id: '1', title: 'Test' } };
    jest.spyOn(service, 'create').mockResolvedValue(expectedResult);

    const result = await controller.create({
      title: 'Test',
      description: 'Test',
      type: 'APPROVAL',
    });

    expect(service.create).toHaveBeenCalled();
    // Controller extrai workflow do objeto retornado pelo service
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('title');
  });
});
