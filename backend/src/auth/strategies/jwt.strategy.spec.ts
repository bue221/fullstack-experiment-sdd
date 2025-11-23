import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import { AuthService } from '../auth.service';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let authService: AuthService;
  let configService: ConfigService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'ADMIN',
    enrollments: [],
  };

  const mockPayload = {
    sub: 1,
    email: 'test@example.com',
    role: 'ADMIN',
  };

  const mockAuthService = {
    validateJwtPayload: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('mock-jwt-secret'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    authService = module.get<AuthService>(AuthService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    it('should return user when payload is valid', async () => {
      mockAuthService.validateJwtPayload.mockResolvedValue(mockUser);

      const result = await strategy.validate(mockPayload);

      expect(authService.validateJwtPayload).toHaveBeenCalledWith(mockPayload);
      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      mockAuthService.validateJwtPayload.mockResolvedValue(null);

      await expect(strategy.validate(mockPayload)).rejects.toThrow(UnauthorizedException);
      expect(authService.validateJwtPayload).toHaveBeenCalledWith(mockPayload);
    });

    it('should call configService.get for jwt secret during initialization', () => {
      expect(configService.get).toHaveBeenCalledWith('jwt.secret');
    });
  });
});

