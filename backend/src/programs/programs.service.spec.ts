jest.mock('../prisma/prisma.service');

import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { EnrollUserDto } from './dto/enroll-user.dto';
import { ProgramStatus } from '../generated/prisma/enums';

describe('ProgramsService', () => {
  let service: ProgramsService;
  let prismaService: PrismaService;

  const mockProgram = {
    id: 1,
    name: 'Test Program',
    description: 'Test Description',
    startDate: new Date('2025-12-01'),
    status: ProgramStatus.ACTIVE,
    ownerId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'ADMIN',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    program: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    userProgram: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgramsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ProgramsService>(ProgramsService);
    prismaService = module.get<PrismaService>(PrismaService);

    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01'));
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  describe('create', () => {
    const createProgramDto: CreateProgramDto = {
      name: 'New Program',
      description: 'New Description',
      startDate: new Date('2025-12-01'),
      status: ProgramStatus.ACTIVE,
    };

    it('should create a program with future start date', async () => {
      mockPrismaService.program.create.mockResolvedValue(mockProgram);

      const result = await service.create(createProgramDto, 1);

      expect(mockPrismaService.program.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: createProgramDto.name,
            ownerId: 1,
          }),
        }),
      );
      expect(result).toEqual(mockProgram);
    });

    it('should throw BadRequestException when start date is in the past', async () => {
      const pastDateDto: CreateProgramDto = {
        ...createProgramDto,
        startDate: new Date('2024-01-01'),
      };

      await expect(service.create(pastDateDto, 1)).rejects.toThrow(BadRequestException);
      expect(mockPrismaService.program.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when start date is today', async () => {
      const todayDto: CreateProgramDto = {
        ...createProgramDto,
        startDate: new Date('2025-01-01'),
      };

      await expect(service.create(todayDto, 1)).rejects.toThrow(BadRequestException);
      expect(mockPrismaService.program.create).not.toHaveBeenCalled();
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.program.create.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createProgramDto, 1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryProgramsDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated programs for owner', async () => {
      mockPrismaService.program.findMany.mockResolvedValue([mockProgram]);
      mockPrismaService.program.count.mockResolvedValue(1);

      const result = await service.findAll(queryDto, 1);

      expect(mockPrismaService.program.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            ownerId: 1,
          }),
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter programs by status when provided', async () => {
      mockPrismaService.program.findMany.mockResolvedValue([mockProgram]);
      mockPrismaService.program.count.mockResolvedValue(1);

      const queryWithStatus: QueryProgramsDto = { ...queryDto, status: ProgramStatus.ACTIVE };
      await service.findAll(queryWithStatus, 1);

      expect(mockPrismaService.program.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            ownerId: 1,
            status: ProgramStatus.ACTIVE,
          }),
        }),
      );
    });

    it('should filter programs by name when provided', async () => {
      mockPrismaService.program.findMany.mockResolvedValue([mockProgram]);
      mockPrismaService.program.count.mockResolvedValue(1);

      const queryWithName: QueryProgramsDto = { ...queryDto, name: 'Test' };
      await service.findAll(queryWithName, 1);

      expect(mockPrismaService.program.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            ownerId: 1,
            name: expect.objectContaining({
              contains: 'Test',
              mode: 'insensitive',
            }),
          }),
        }),
      );
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.program.findMany.mockRejectedValue(new Error('Database error'));

      await expect(service.findAll(queryDto, 1)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('findOne', () => {
    it('should return program when user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);

      const result = await service.findOne(1, 1, 'ADMIN');

      expect(result).toEqual(mockProgram);
    });

    it('should return program when user is enrolled', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.userProgram.findUnique.mockResolvedValue({
        userId: 2,
        programId: 1,
      });

      const result = await service.findOne(1, 2, 'STUDENT');

      expect(mockPrismaService.userProgram.findUnique).toHaveBeenCalled();
      expect(result).toEqual(mockProgram);
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999, 1, 'ADMIN')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when ADMIN tries to access non-owned program', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.findOne(1, 1, 'ADMIN')).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when STUDENT tries to access non-enrolled program', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.userProgram.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1, 2, 'STUDENT')).rejects.toThrow(ForbiddenException);
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.program.findUnique.mockRejectedValue(new Error('Database error'));

      await expect(service.findOne(1, 1, 'ADMIN')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('update', () => {
    const updateProgramDto: UpdateProgramDto = {
      name: 'Updated Program',
    };

    it('should update program when user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.program.update.mockResolvedValue({
        ...mockProgram,
        name: updateProgramDto.name,
      });

      const result = await service.update(1, updateProgramDto, 1);

      expect(mockPrismaService.program.update).toHaveBeenCalled();
      expect(result.name).toBe(updateProgramDto.name);
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.update(999, updateProgramDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.update(1, updateProgramDto, 1)).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when start date is in the past', async () => {
      const updateWithPastDate: UpdateProgramDto = {
        startDate: new Date('2024-01-01'),
      };
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);

      await expect(service.update(1, updateWithPastDate, 1)).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.program.update.mockRejectedValue(new Error('Database error'));

      await expect(service.update(1, updateProgramDto, 1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('remove', () => {
    it('should delete program when user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.program.delete.mockResolvedValue(mockProgram);

      const result = await service.remove(1, 1);

      expect(mockPrismaService.program.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result.message).toContain('deleted successfully');
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.remove(1, 1)).rejects.toThrow(ForbiddenException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.program.delete.mockRejectedValue(new Error('Database error'));

      await expect(service.remove(1, 1)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('enrollUser', () => {
    const enrollUserDto: EnrollUserDto = {
      userId: 2,
    };

    it('should enroll user when program exists and user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue(null);
      mockPrismaService.userProgram.create.mockResolvedValue({
        userId: 2,
        programId: 1,
        user: mockUser,
        program: mockProgram,
      });

      const result = await service.enrollUser(1, enrollUserDto, 1);

      expect(mockPrismaService.userProgram.create).toHaveBeenCalled();
      expect(result).toHaveProperty('id');
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.enrollUser(999, enrollUserDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.enrollUser(1, enrollUserDto, 1)).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.enrollUser(1, enrollUserDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when user is already enrolled', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue({
        userId: 2,
        programId: 1,
      });

      await expect(service.enrollUser(1, enrollUserDto, 1)).rejects.toThrow(ConflictException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue(null);
      mockPrismaService.userProgram.create.mockRejectedValue(new Error('Database error'));

      await expect(service.enrollUser(1, enrollUserDto, 1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('getUsersByProgram', () => {
    it('should return enrolled users when user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.userProgram.findMany.mockResolvedValue([
        {
          userId: 2,
          programId: 1,
          user: mockUser,
          createdAt: new Date(),
        },
      ]);

      const result = await service.getUsersByProgram(1, 1);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('enrollmentDate');
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.getUsersByProgram(999, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.getUsersByProgram(1, 1)).rejects.toThrow(ForbiddenException);
    });

    it('should throw InternalServerErrorException when database query fails', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.userProgram.findMany.mockRejectedValue(new Error('Database error'));

      await expect(service.getUsersByProgram(1, 1)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('unenrollUser', () => {
    it('should unenroll user when enrollment exists and user is owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue({
        userId: 2,
        programId: 1,
      });
      mockPrismaService.userProgram.delete.mockResolvedValue({});

      const result = await service.unenrollUser(1, 2, 1);

      expect(mockPrismaService.userProgram.delete).toHaveBeenCalled();
      expect(result.message).toContain('unenrolled');
    });

    it('should throw NotFoundException when program does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(null);

      await expect(service.unenrollUser(999, 2, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue({
        ...mockProgram,
        ownerId: 999,
      });

      await expect(service.unenrollUser(1, 2, 1)).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.unenrollUser(1, 999, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when user is not enrolled', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue(null);

      await expect(service.unenrollUser(1, 2, 1)).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException when database operation fails', async () => {
      mockPrismaService.program.findUnique.mockResolvedValue(mockProgram);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.userProgram.findUnique.mockResolvedValue({
        userId: 2,
        programId: 1,
      });
      mockPrismaService.userProgram.delete.mockRejectedValue(new Error('Database error'));

      await expect(service.unenrollUser(1, 2, 1)).rejects.toThrow(InternalServerErrorException);
    });
  });
});

