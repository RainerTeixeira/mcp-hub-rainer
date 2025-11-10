import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../../src/modules/users/infrastructure/controllers/users.controller';
import { UsersService } from '../../../src/modules/users/application/services/users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            getProfile: jest.fn(),
            getMe: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar getProfile do service', async () => {
    const expectedResult = {
      message: 'Endpoint de perfil',
      timestamp: new Date().toISOString(),
    };

    jest.spyOn(service, 'getProfile').mockResolvedValue(expectedResult);

    // Simula request com usuário autenticado
    const req: any = { user: { id: 'user-1' } };
    const result = await controller.getProfile(req as any);

    expect(service.getProfile).toHaveBeenCalled();
    expect(result).toEqual(expectedResult);
  });

  it('deve chamar getMe do service', async () => {
    const expectedResult = {
      message: 'Endpoint público de usuários',
      timestamp: new Date().toISOString(),
    };

    jest.spyOn(service, 'getMe').mockResolvedValue(expectedResult);

    const req: any = { user: { id: 'user-1' } };
    const result = await controller.getMe(req as any);

    expect(service.getMe).toHaveBeenCalled();
    expect(result).toEqual(expectedResult);
  });
});
