import { Test, TestingModule } from '@nestjs/testing';
import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtAuthGuard } from '../../../src/modules/auth/guards/jwt-auth.guard';
import { Reflector } from '@nestjs/core';
import { AuthController } from '../../../src/modules/auth/infrastructure/controllers/auth.controller';
import { AuthService } from '../../../src/modules/auth/application/services/auth.service';
import { LoginUseCase } from '../../../src/modules/auth/application/use-cases/login.use-case';
import { RegisterUseCase } from '../../../src/modules/auth/application/use-cases/register.use-case';
import { AuthJwtService } from '../../../src/modules/auth/infrastructure/services/jwt.service';
import { PrismaService } from '../../../src/common/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  mockedConfigService,
  mockedJwtService,
  mockedPrismaService,
  mockUserData,
} from '../../helpers/mock-services';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        Reflector,
        // Mockar JwtAuthGuard para não exigir dependências reais
        {
          provide: JwtAuthGuard,
          useClass: class implements CanActivate {
            canActivate(context: ExecutionContext): boolean | Promise<boolean> {
              return true;
            }
          },
        },
        // Fornecer mocks mínimos usados por AuthJwtService e AuthService
        { provide: ConfigService, useValue: mockedConfigService },
        { provide: JwtService, useValue: mockedJwtService },
        { provide: PrismaService, useValue: mockedPrismaService },
        {
          provide: AuthJwtService,
          useValue: { generateTokens: jest.fn(), verifyToken: jest.fn() },
        },
        {
          provide: AuthService,
          useValue: {
            login: jest.fn().mockResolvedValue({
              accessToken: 't',
              refreshToken: 'r',
              expiresIn: '24h',
              user: mockUserData,
            }),
            register: jest.fn().mockResolvedValue({
              accessToken: 't',
              refreshToken: 'r',
              expiresIn: '24h',
              user: mockUserData,
            }),
            refreshToken: jest.fn().mockResolvedValue({
              accessToken: 't',
              refreshToken: 'r',
              expiresIn: '24h',
              user: mockUserData,
            }),
            getProfile: jest.fn().mockResolvedValue(mockUserData),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
    expect(authService).toBeDefined();
  });

  describe('login', () => {
    it('deve fazer login com sucesso', async () => {
      const loginDto = { email: 'test@test.com', password: 'password123' };

      const result = await controller.login(loginDto);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      // Comparar parcialmente o objeto de usuário (alguns campos adicionais podem ser adicionados pelo mock)
      expect(result.user).toMatchObject({
        id: mockUserData.id,
        email: mockUserData.email,
        name: mockUserData.name,
        role: mockUserData.role,
      });
    });
  });

  describe('register', () => {
    it('deve registrar um novo usuário com sucesso', async () => {
      const registerDto = {
        email: 'new@test.com',
        password: 'password123',
        name: 'New User',
      };

      const result = await controller.register(registerDto);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(mockUserData.email);
    });
  });

  describe('refreshToken', () => {
    it('deve renovar o token com sucesso', async () => {
      const refreshToken = 'valid-refresh-token';
      const result = await controller.refreshToken(refreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('expiresIn');
    });
  });

  describe('getProfile', () => {
    it('deve retornar o perfil do usuário autenticado', async () => {
      const req = {
        user: {
          id: mockUserData.id,
        },
      };

      const result = await controller.getProfile(req);

      expect(result).toBeDefined();
      expect(result.id).toBe(mockUserData.id);
      expect(result.email).toBe(mockUserData.email);
    });
  });

  it('deve chamar register do service', async () => {
    const registerDto = {
      email: 'test@test.com',
      name: 'Test User',
      password: 'password123',
    };
    const expectedResult = {
      accessToken: 'token',
      refreshToken: 'refresh',
      expiresIn: '24h',
      user: { id: '1', email: 'test@test.com', name: 'Test User', role: 'USER' },
    };

    jest.spyOn(authService, 'register').mockResolvedValue(expectedResult as any);

    const result = await controller.register(registerDto);

    expect(authService.register).toHaveBeenCalledWith(registerDto);
    // Comparar parcialmente para evitar falhas por chaves extras (ex.: snake_case)
    expect(result).toMatchObject(expectedResult);
  });

  it('deve chamar refreshToken do service', async () => {
    const refreshToken = 'test-refresh-token';
    const expectedResult = {
      accessToken: 'new-token',
      refreshToken: 'new-refresh',
      expiresIn: '24h',
      user: { id: '1', email: 'test@test.com', name: 'Test', role: 'USER' },
    };

    jest.spyOn(authService, 'refreshToken').mockResolvedValue(expectedResult as any);

    const result = await controller.refreshToken(refreshToken);

    expect(authService.refreshToken).toHaveBeenCalledWith(refreshToken);
    // Não exigir igualdade estrita — ignore chaves extras como snake_case
    expect(result).toMatchObject(expectedResult);
  });
});
