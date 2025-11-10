import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../../../src/modules/users/application/services/users.service';
import { PrismaService } from '../../../../src/common/prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  it('deve retornar perfil do usuário', async () => {
    const mockUser = {
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
      avatar: null,
      emailVerified: false,
      isActive: true,
      lastLogin: new Date(),
      settings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const result = await service.getProfile('user-1');

    expect(result).toEqual(mockUser);
  });

  it('deve retornar informações públicas', async () => {
    const mockUser = {
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
      avatar: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const result = await service.getMe('user-1');

    expect(result).toEqual(mockUser);
  });
});
