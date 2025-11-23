import { Test, TestingModule } from '@nestjs/testing';
import { ProgramsController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { EnrollUserDto } from './dto/enroll-user.dto';
import { ProgramStatus } from '../generated/prisma/enums';

describe('ProgramsController', () => {
  let controller: ProgramsController;
  let programsService: ProgramsService;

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
    enrollments: [],
  };

  const mockProgramsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    enrollUser: jest.fn(),
    getUsersByProgram: jest.fn(),
    unenrollUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProgramsController],
      providers: [
        {
          provide: ProgramsService,
          useValue: mockProgramsService,
        },
      ],
    }).compile();

    controller = module.get<ProgramsController>(ProgramsController);
    programsService = module.get<ProgramsService>(ProgramsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    const queryDto: QueryProgramsDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated programs', async () => {
      const mockResponse = {
        data: [mockProgram],
        meta: {
          total: 1,
          page: 1,
          lastPage: 1,
        },
      };
      mockProgramsService.findAll.mockResolvedValue(mockResponse);

      const result = await controller.findAll(queryDto, mockUser);

      expect(programsService.findAll).toHaveBeenCalledWith(queryDto, mockUser.id);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('create', () => {
    const createProgramDto: CreateProgramDto = {
      name: 'New Program',
      description: 'New Description',
      startDate: new Date('2025-12-01'),
      status: ProgramStatus.ACTIVE,
    };

    it('should create a new program', async () => {
      mockProgramsService.create.mockResolvedValue(mockProgram);

      const result = await controller.create(createProgramDto, mockUser);

      expect(programsService.create).toHaveBeenCalledWith(createProgramDto, mockUser.id);
      expect(result).toEqual(mockProgram);
    });
  });

  describe('findOne', () => {
    it('should return program when user has access', async () => {
      mockProgramsService.findOne.mockResolvedValue(mockProgram);

      const result = await controller.findOne(1, mockUser);

      expect(programsService.findOne).toHaveBeenCalledWith(1, mockUser.id, mockUser.role);
      expect(result).toEqual(mockProgram);
    });
  });

  describe('update', () => {
    const updateProgramDto: UpdateProgramDto = {
      name: 'Updated Program',
    };

    it('should update program when user is owner', async () => {
      const updatedProgram = { ...mockProgram, name: updateProgramDto.name };
      mockProgramsService.update.mockResolvedValue(updatedProgram);

      const result = await controller.update(1, updateProgramDto, mockUser);

      expect(programsService.update).toHaveBeenCalledWith(1, updateProgramDto, mockUser.id);
      expect(result).toEqual(updatedProgram);
    });
  });

  describe('patch', () => {
    const updateProgramDto: UpdateProgramDto = {
      description: 'Updated Description',
    };

    it('should partially update program when user is owner', async () => {
      const updatedProgram = { ...mockProgram, description: updateProgramDto.description };
      mockProgramsService.update.mockResolvedValue(updatedProgram);

      const result = await controller.patch(1, updateProgramDto, mockUser);

      expect(programsService.update).toHaveBeenCalledWith(1, updateProgramDto, mockUser.id);
      expect(result).toEqual(updatedProgram);
    });
  });

  describe('remove', () => {
    it('should delete program when user is owner', async () => {
      const mockResponse = { message: 'Program with ID 1 has been deleted successfully' };
      mockProgramsService.remove.mockResolvedValue(mockResponse);

      const result = await controller.remove(1, mockUser);

      expect(programsService.remove).toHaveBeenCalledWith(1, mockUser.id);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('enrollUser', () => {
    const enrollUserDto: EnrollUserDto = {
      userId: 2,
    };

    it('should enroll user to program', async () => {
      const mockEnrollment = {
        id: 2,
        email: 'student@example.com',
        fullName: 'Student User',
        program: mockProgram,
      };
      mockProgramsService.enrollUser.mockResolvedValue(mockEnrollment);

      const result = await controller.enrollUser(1, enrollUserDto, mockUser);

      expect(programsService.enrollUser).toHaveBeenCalledWith(1, enrollUserDto, mockUser.id);
      expect(result).toEqual(mockEnrollment);
    });
  });

  describe('getUsersByProgram', () => {
    it('should return users enrolled in program', async () => {
      const mockUsers = [
        {
          id: 2,
          email: 'student@example.com',
          fullName: 'Student User',
          enrollmentDate: new Date(),
        },
      ];
      mockProgramsService.getUsersByProgram.mockResolvedValue(mockUsers);

      const result = await controller.getUsersByProgram(1, mockUser);

      expect(programsService.getUsersByProgram).toHaveBeenCalledWith(1, mockUser.id);
      expect(result).toEqual(mockUsers);
    });
  });

  describe('unenrollUser', () => {
    it('should unenroll user from program', async () => {
      const mockResponse = {
        message: 'User with ID 2 has been successfully unenrolled from program 1',
      };
      mockProgramsService.unenrollUser.mockResolvedValue(mockResponse);

      const result = await controller.unenrollUser(1, 2, mockUser);

      expect(programsService.unenrollUser).toHaveBeenCalledWith(1, 2, mockUser.id);
      expect(result).toEqual(mockResponse);
    });
  });
});

