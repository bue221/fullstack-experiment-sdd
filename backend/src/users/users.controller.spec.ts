import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { UserRole } from '../generated/prisma/enums';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    fullName: 'Test User',
    role: UserRole.ADMIN,
    createdAt: new Date(),
    updatedAt: new Date(),
    enrollments: [],
  };

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    searchByEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'newuser@example.com',
      fullName: 'New User',
      password: 'password123',
      role: UserRole.STUDENT,
    };

    it('should create a new user', async () => {
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await controller.create(createUserDto);

      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    const queryDto: QueryUsersDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated users', async () => {
      const mockResponse = {
        items: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      mockUsersService.findAll.mockResolvedValue(mockResponse);

      const result = await controller.findAll(queryDto);

      expect(usersService.findAll).toHaveBeenCalledWith(queryDto);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('findOne', () => {
    it('should return user when user exists and is accessible', async () => {
      mockUsersService.findOne.mockResolvedValue(mockUser);

      const currentUser = { ...mockUser, role: UserRole.ADMIN };
      const result = await controller.findOne(1, currentUser);

      expect(usersService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it('should allow ADMIN to access any user', async () => {
      mockUsersService.findOne.mockResolvedValue(mockUser);

      const currentUser = { id: 999, role: UserRole.ADMIN, email: 'admin@example.com' };
      const result = await controller.findOne(1, currentUser);

      expect(result).toEqual(mockUser);
    });

    it('should allow user to access their own profile', async () => {
      mockUsersService.findOne.mockResolvedValue(mockUser);

      const currentUser = { ...mockUser };
      const result = await controller.findOne(1, currentUser);

      expect(result).toEqual(mockUser);
    });

    it('should throw ForbiddenException when STUDENT tries to access other user', async () => {
      const currentUser = { id: 1, role: UserRole.STUDENT, email: 'student@example.com' };

      await expect(controller.findOne(999, currentUser)).rejects.toThrow(ForbiddenException);
      expect(usersService.findOne).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      fullName: 'Updated Name',
    };

    it('should update user when user exists', async () => {
      const updatedUser = { ...mockUser, fullName: updateUserDto.fullName };
      mockUsersService.update.mockResolvedValue(updatedUser);

      const result = await controller.update(1, updateUserDto);

      expect(usersService.update).toHaveBeenCalledWith(1, updateUserDto);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('remove', () => {
    it('should delete user when user exists', async () => {
      const mockResponse = { message: 'User with ID 2 has been deleted successfully' };
      mockUsersService.remove.mockResolvedValue(mockResponse);

      const currentUser = { id: 1, role: UserRole.ADMIN, email: 'admin@example.com' };
      const result = await controller.remove(2, currentUser);

      expect(usersService.remove).toHaveBeenCalledWith(2, currentUser.id);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('searchByEmail', () => {
    it('should return users matching email', async () => {
      const mockUsers = [mockUser];
      mockUsersService.searchByEmail.mockResolvedValue(mockUsers);

      const result = await controller.searchByEmail('test', 10);

      expect(usersService.searchByEmail).toHaveBeenCalledWith('test', 10);
      expect(result).toEqual(mockUsers);
    });

    it('should throw BadRequestException when email is missing', async () => {
      await expect(controller.searchByEmail('', undefined)).rejects.toThrow(BadRequestException);
      expect(usersService.searchByEmail).not.toHaveBeenCalled();
    });

    it('should use default limit when not provided', async () => {
      const mockUsers = [mockUser];
      mockUsersService.searchByEmail.mockResolvedValue(mockUsers);

      await controller.searchByEmail('test', undefined);

      expect(usersService.searchByEmail).toHaveBeenCalledWith('test', 10);
    });
  });
});

