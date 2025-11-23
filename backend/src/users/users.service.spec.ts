jest.mock('../prisma/prisma.service');
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { UserRole } from '../generated/prisma/enums';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: PrismaService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    fullName: 'Test User',
    role: UserRole.ADMIN,
    createdAt: new Date(),
    updatedAt: new Date(),
    enrollments: [],
  };

  const mockUserWithoutPassword = {
    id: mockUser.id,
    email: mockUser.email,
    fullName: mockUser.fullName,
    role: mockUser.role,
    createdAt: mockUser.createdAt,
    updatedAt: mockUser.updatedAt,
    enrollments: mockUser.enrollments,
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'newuser@example.com',
      fullName: 'New User',
      password: 'password123',
      role: UserRole.STUDENT,
    };

    it('should create a new user with hashed password', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue({
        ...mockUserWithoutPassword,
        email: createUserDto.email,
        fullName: createUserDto.fullName,
        role: createUserDto.role,
      });
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      const result = await service.create(createUserDto);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: createUserDto.email },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 10);
      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(result).not.toHaveProperty('password');
      expect(result.email).toBe(createUserDto.email);
    });

    it('should throw ConflictException when email already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(service.create(createUserDto)).rejects.toThrow(ConflictException);
      expect(mockPrismaService.user.create).not.toHaveBeenCalled();
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createUserDto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('findAll', () => {
    const queryDto: QueryUsersDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated users without passwords', async () => {
      const mockUsers = [
        { ...mockUser, password: 'hashed1' },
        { ...mockUser, id: 2, email: 'user2@example.com', password: 'hashed2' },
      ];
      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);
      mockPrismaService.user.count.mockResolvedValue(2);

      const result = await service.findAll(queryDto);

      expect(mockPrismaService.user.findMany).toHaveBeenCalled();
      expect(result.items).toHaveLength(2);
      expect(result.items[0]).not.toHaveProperty('password');
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter users by role when provided', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);
      mockPrismaService.user.count.mockResolvedValue(1);

      const queryWithRole: QueryUsersDto = { ...queryDto, role: UserRole.ADMIN };
      await service.findAll(queryWithRole);

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            role: UserRole.ADMIN,
          }),
        }),
      );
    });

    it('should filter users by search term when provided', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);
      mockPrismaService.user.count.mockResolvedValue(1);

      const queryWithSearch: QueryUsersDto = { ...queryDto, search: 'test' };
      await service.findAll(queryWithSearch);

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ email: expect.any(Object) }),
              expect.objectContaining({ fullName: expect.any(Object) }),
            ]),
          }),
        }),
      );
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.user.findMany.mockRejectedValue(new Error('Database error'));

      await expect(service.findAll(queryDto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('findOne', () => {
    it('should return user without password when user exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          enrollments: {
            include: {
              program: true,
            },
          },
        },
      });
      expect(result).not.toHaveProperty('password');
      expect(result.id).toBe(1);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.user.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(service.findOne(1)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      fullName: 'Updated Name',
    };

    it('should update user when user exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.update.mockResolvedValue({
        ...mockUserWithoutPassword,
        fullName: updateUserDto.fullName,
      });

      const result = await service.update(1, updateUserDto);

      expect(mockPrismaService.user.update).toHaveBeenCalled();
      expect(result.fullName).toBe(updateUserDto.fullName);
      expect(result).not.toHaveProperty('password');
    });

    it('should hash password when password is being updated', async () => {
      const updateWithPassword: UpdateUserDto = {
        password: 'newPassword123',
      };
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.update.mockResolvedValue(mockUserWithoutPassword);
      (bcrypt.hash as jest.Mock).mockResolvedValue('newHashedPassword');

      await service.update(1, updateWithPassword);

      expect(bcrypt.hash).toHaveBeenCalledWith(updateWithPassword.password, 10);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.update(999, updateUserDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when email already exists', async () => {
      const updateWithEmail: UpdateUserDto = {
        email: 'existing@example.com',
      };
      mockPrismaService.user.findUnique
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce({ ...mockUser, email: 'existing@example.com' });

      await expect(service.update(1, updateWithEmail)).rejects.toThrow(ConflictException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.update.mockRejectedValue(new Error('Database error'));

      await expect(service.update(1, updateUserDto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('remove', () => {
    it('should delete user when user exists and is not current user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove(1, 2);

      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result.message).toContain('deleted successfully');
    });

    it('should throw BadRequestException when attempting self-deletion', async () => {
      await expect(service.remove(1, 1)).rejects.toThrow(BadRequestException);
      expect(mockPrismaService.user.delete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.delete.mockRejectedValue(new Error('Database error'));

      await expect(service.remove(1, 2)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('searchByEmail', () => {
    it('should return users matching email without passwords', async () => {
      const mockUsers = [
        { ...mockUser, password: 'hashed1' },
        { ...mockUser, id: 2, email: 'test2@example.com', password: 'hashed2' },
      ];
      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      const result = await service.searchByEmail('test', 10);

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            email: expect.objectContaining({
              contains: 'test',
              mode: 'insensitive',
            }),
          }),
          take: 10,
        }),
      );
      expect(result).toHaveLength(2);
      expect(result[0]).not.toHaveProperty('password');
    });

    it('should respect limit parameter', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);

      await service.searchByEmail('test', 5);

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 5,
        }),
      );
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.user.findMany.mockRejectedValue(new Error('Database error'));

      await expect(service.searchByEmail('test', 10)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});

