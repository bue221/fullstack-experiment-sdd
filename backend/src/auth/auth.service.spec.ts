jest.mock('../prisma/prisma.service');
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

describe('AuthService', () => {
  let service: AuthService;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    fullName: 'Test User',
    role: 'ADMIN',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUserWithoutPassword = {
    id: mockUser.id,
    email: mockUser.email,
    fullName: mockUser.fullName,
    role: mockUser.role,
    createdAt: mockUser.createdAt,
    updatedAt: mockUser.updatedAt,
    enrollments: [],
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('validateUser', () => {
    it('should return user without password when credentials are valid', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        ...mockUser,
        enrollments: [],
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        include: {
          enrollments: {
            include: {
              program: true,
            },
          },
        },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
      expect(result).toEqual(mockUserWithoutPassword);
    });

    it('should return null when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      (bcrypt.compare as jest.Mock).mockClear();

      const result = await service.validateUser('nonexistent@example.com', 'password123');

      expect(result).toBeNull();
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should return null when password is invalid', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        ...mockUser,
        enrollments: [],
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser('test@example.com', 'wrongPassword');

      expect(result).toBeNull();
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.user.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(service.validateUser('test@example.com', 'password123')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('validateJwtPayload', () => {
    const mockPayload = {
      sub: 1,
      email: 'test@example.com',
      role: 'ADMIN',
    };

    it('should return user without password when payload is valid', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        ...mockUser,
        enrollments: [],
      });

      const result = await service.validateJwtPayload(mockPayload);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockPayload.sub },
        include: {
          enrollments: {
            include: {
              program: true,
            },
          },
        },
      });
      expect(result).toEqual(mockUserWithoutPassword);
    });

    it('should return null when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.validateJwtPayload(mockPayload);

      expect(result).toBeNull();
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.user.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(service.validateJwtPayload(mockPayload)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('login', () => {
    it('should generate and return JWT access token', async () => {
      const mockToken = 'mock.jwt.token';
      mockJwtService.sign.mockReturnValue(mockToken);

      const result = await service.login(mockUserWithoutPassword);

      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: mockUserWithoutPassword.id,
        email: mockUserWithoutPassword.email,
        role: mockUserWithoutPassword.role,
      });
      expect(result).toEqual({
        access_token: mockToken,
      });
    });

    it('should throw InternalServerErrorException when token generation fails', async () => {
      mockJwtService.sign.mockImplementation(() => {
        throw new Error('JWT error');
      });

      await expect(service.login(mockUserWithoutPassword)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});

