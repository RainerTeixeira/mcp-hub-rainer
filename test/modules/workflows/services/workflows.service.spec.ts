import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowsService } from '../../../../src/modules/workflows/application/services/workflows.service';
import { PrismaService } from '../../../../src/common/prisma/prisma.service';

describe('WorkflowsService', () => {
  let service: WorkflowsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowsService,
        {
          provide: PrismaService,
          useValue: {
            workflow: {
              findMany: jest.fn(),
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<WorkflowsService>(WorkflowsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  it('deve listar workflows', async () => {
    jest.spyOn(prisma.workflow, 'findMany').mockResolvedValue([
      {
        id: '1',
        title: 'Test',
        type: 'APPROVAL',
        status: 'PENDING',
        createdById: '1',
        description: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        steps: [],
        _count: { steps: 0, notifications: 0 },
      },
    ]);

    const result = await service.list();

    expect(result).toHaveProperty('workflows');
    expect(Array.isArray(result.workflows)).toBe(true);
  });

  it('deve criar workflow', async () => {
    const mockWorkflow = {
      id: '1',
      title: 'Test',
      description: 'Test',
      type: 'APPROVAL',
      status: 'PENDING',
      createdById: 'temp-id',
      metadata: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      steps: [],
    };

    jest.spyOn(prisma.workflow, 'create').mockResolvedValue(mockWorkflow as any);

    const result = await service.create({
      title: 'Test',
      description: 'Test',
      type: 'APPROVAL',
      userId: 'user-1',
    });

    expect(result).toHaveProperty('workflow');
    expect(result.workflow).toHaveProperty('id', '1');
  });

  it('deve buscar workflow por ID', async () => {
    jest.spyOn(prisma.workflow, 'findUnique').mockResolvedValue({
      id: '1',
      title: 'Test',
      type: 'APPROVAL',
      status: 'PENDING',
      createdById: '1',
      description: null,
      metadata: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const result = await service.findOne('1');

    expect(result).toHaveProperty('workflow');
  });

  it('deve atualizar workflow', async () => {
    const mockWorkflow = {
      id: '1',
      title: 'Updated',
      type: 'APPROVAL',
      status: 'PENDING',
      createdById: '1',
      description: null,
      metadata: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      steps: [],
    };

    jest.spyOn(prisma.workflow, 'findUnique').mockResolvedValue(mockWorkflow as any);
    jest.spyOn(prisma.workflow, 'update').mockResolvedValue(mockWorkflow as any);

    const result = await service.update('1', { title: 'Updated' });

    expect(result).toHaveProperty('workflow');
    expect(result.workflow).toHaveProperty('title', 'Updated');
  });

  it('deve deletar workflow', async () => {
    const mockWorkflow = {
      id: '1',
      title: 'Test',
      steps: [],
    };

    jest.spyOn(prisma.workflow, 'findUnique').mockResolvedValue(mockWorkflow as any);
    jest.spyOn(prisma.workflow, 'delete').mockResolvedValue(mockWorkflow as any);

    const result = await service.delete('1');

    expect(result).toHaveProperty('message');
    expect(result).toHaveProperty('workflow');
    expect(result.message).toBe('Workflow deletado com sucesso');
  });
});
