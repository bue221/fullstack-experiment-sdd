import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'ADMIN',
    enrollments: [],
  };

  const mockAuthResponse: AuthResponseDto = {
    access_token: 'mock.jwt.token',
  };

  const mockAuthService = {
    login: jest.fn(),
    validateUser: jest.fn(),
    validateJwtPayload: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    const mockLoginDto: LoginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should return access token when login is successful', async () => {
      mockAuthService.login.mockResolvedValue(mockAuthResponse);

      const req = { user: mockUser };
      const result = await controller.login(mockLoginDto, req);

      expect(authService.login).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockAuthResponse);
    });

    it('should call authService.login with request user', async () => {
      mockAuthService.login.mockResolvedValue(mockAuthResponse);

      const req = { user: mockUser };
      await controller.login(mockLoginDto, req);

      expect(authService.login).toHaveBeenCalledTimes(1);
      expect(authService.login).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('getProfile', () => {
    it('should return current user profile', async () => {
      const result = await controller.getProfile(mockUser);

      expect(result).toEqual(mockUser);
    });

    it('should return user without password', async () => {
      const result = await controller.getProfile(mockUser);

      expect(result).not.toHaveProperty('password');
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email');
    });
  });
});

