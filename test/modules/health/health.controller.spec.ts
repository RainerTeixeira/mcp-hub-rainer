import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from '../../../src/modules/health/infrastructure/controllers/health.controller';
import { HealthService } from '../../../src/modules/health/application/services/health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            check: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar check do service e retornar status up', async () => {
    const expectedResult = {
      status: 'up',
      timestamp: new Date().toISOString(),
      database: 'connected',
    };

    jest.spyOn(service, 'check').mockResolvedValue(expectedResult);

    const result = await controller.check();

    expect(service.check).toHaveBeenCalled();
    expect(result).toEqual(expectedResult);
    expect(result.status).toBe('up');
    expect(result.database).toBe('connected');
  });

  it('deve chamar check do service e retornar status down', async () => {
    const expectedResult = {
      status: 'down',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
    };

    jest.spyOn(service, 'check').mockResolvedValue(expectedResult);

    const result = await controller.check();

    expect(service.check).toHaveBeenCalled();
    expect(result).toEqual(expectedResult);
    expect(result.status).toBe('down');
    expect(result.database).toBe('disconnected');
  });
});
