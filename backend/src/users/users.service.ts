import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * Users Service.
 * Handles business logic for user operations with security and validation.
 * 
 * Responsibilities:
 * - Create users with password hashing
 * - Update users with validation
 * - Delete users with safety checks
 * - List users with pagination and filtering
 * - Validate email uniqueness
 * - Handle role-based access control
 */
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private prisma: PrismaService) { }

  /**
   * Creates a new user with hashed password.
   * Validates email uniqueness and program existence.
   * 
   * @param createUserDto - User data for creation
   * @returns Created user without password
   * @throws ConflictException if email already exists
   * @throws BadRequestException if programId is invalid
   * @throws InternalServerErrorException if database operation fails
   */
  async create(createUserDto: CreateUserDto) {
    try {
      this.logger.debug(`Creating user with email: ${createUserDto.email}`);

      // Check if email already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        this.logger.warn(`Attempted to create user with existing email: ${createUserDto.email}`);
        throw new ConflictException(`User with email ${createUserDto.email} already exists`);
      }

      // Validate programId if provided
      if (createUserDto.programId) {
        const program = await this.prisma.program.findUnique({
          where: { id: createUserDto.programId },
        });

        if (!program) {
          this.logger.warn(`Attempted to assign invalid program ID: ${createUserDto.programId}`);
          throw new BadRequestException(`Program with ID ${createUserDto.programId} does not exist`);
        }
      }

      // Hash password using bcrypt (10 salt rounds)
      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

      // Create user
      const user = await this.prisma.user.create({
        data: {
          email: createUserDto.email,
          fullName: createUserDto.fullName,
          password: hashedPassword,
          role: createUserDto.role,
          programId: createUserDto.programId || null,
        },
        include: {
          program: true,
        },
      });

      // Remove password from response
      const { password, ...result } = user;

      this.logger.log(`Successfully created user: ${user.email} with role: ${user.role}`);
      return result;
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Error creating user with email: ${createUserDto.email}`, error);
      throw new InternalServerErrorException('An error occurred while creating the user');
    }
  }

  /**
   * Retrieves all users with pagination and filtering.
   * 
   * @param queryDto - Query parameters for pagination and filtering
   * @returns Object containing users array, total count, page, and limit
   * @throws InternalServerErrorException if database query fails
   */
  async findAll(queryDto: QueryUsersDto) {
    try {
      const { page = 1, limit = 10, role, search, programId } = queryDto;
      const skip = (page - 1) * limit;

      this.logger.debug(`Fetching users - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ role, search, programId })}`);

      // Build where clause for filtering
      const where: any = {};

      if (role) {
        where.role = role;
      }

      if (programId) {
        where.programId = programId;
      }

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { fullName: { contains: search, mode: 'insensitive' } },
        ];
      }

      // Fetch users and total count in parallel
      const [users, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: {
            createdAt: 'desc',
          },
          include: {
            program: true,
          },
        }),
        this.prisma.user.count({ where }),
      ]);

      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);

      this.logger.log(`Successfully fetched ${users.length} users out of ${total} total`);

      return {
        items: usersWithoutPasswords,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      this.logger.error('Error fetching users', error);
      throw new InternalServerErrorException('An error occurred while fetching users');
    }
  }

  /**
   * Retrieves a single user by ID.
   * 
   * @param id - User ID
   * @returns User object without password
   * @throws NotFoundException if user does not exist
   * @throws InternalServerErrorException if database query fails
   */
  async findOne(id: number) {
    try {
      this.logger.debug(`Fetching user with ID: ${id}`);

      const user = await this.prisma.user.findUnique({
        where: { id },
        include: {
          program: true,
        },
      });

      if (!user) {
        this.logger.warn(`User not found with ID: ${id}`);
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      // Remove password from response
      const { password, ...result } = user;

      this.logger.log(`Successfully fetched user: ${user.email}`);
      return result;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`Error fetching user with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while fetching the user');
    }
  }

  /**
   * Updates a user by ID.
   * Validates email uniqueness if email is being updated.
   * Hashes password if password is being updated.
   * 
   * @param id - User ID
   * @param updateUserDto - User data for update
   * @returns Updated user without password
   * @throws NotFoundException if user does not exist
   * @throws ConflictException if email already exists
   * @throws BadRequestException if programId is invalid
   * @throws InternalServerErrorException if database operation fails
   */
  async update(id: number, updateUserDto: UpdateUserDto) {
    try {
      this.logger.debug(`Updating user with ID: ${id}`);

      // Check if user exists
      const existingUser = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        this.logger.warn(`Attempted to update non-existent user with ID: ${id}`);
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      // Check email uniqueness if email is being updated
      if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
        const emailExists = await this.prisma.user.findUnique({
          where: { email: updateUserDto.email },
        });

        if (emailExists) {
          this.logger.warn(`Attempted to update user with existing email: ${updateUserDto.email}`);
          throw new ConflictException(`User with email ${updateUserDto.email} already exists`);
        }
      }

      // Validate programId if provided
      if (updateUserDto.programId !== undefined && updateUserDto.programId !== null) {
        const program = await this.prisma.program.findUnique({
          where: { id: updateUserDto.programId },
        });

        if (!program) {
          this.logger.warn(`Attempted to assign invalid program ID: ${updateUserDto.programId}`);
          throw new BadRequestException(`Program with ID ${updateUserDto.programId} does not exist`);
        }
      }

      // Prepare update data
      const updateData: any = { ...updateUserDto };

      // Hash password if it's being updated
      if (updateUserDto.password) {
        updateData.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      // Update user
      const user = await this.prisma.user.update({
        where: { id },
        data: updateData,
        include: {
          program: true,
        },
      });

      // Remove password from response
      const { password, ...result } = user;

      this.logger.log(`Successfully updated user: ${user.email}`);
      return result;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Error updating user with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while updating the user');
    }
  }

  /**
   * Deletes a user by ID.
   * Prevents self-deletion by checking user ID.
   * 
   * @param id - User ID to delete
   * @param currentUserId - ID of the current user performing the deletion
   * @returns Success message
   * @throws NotFoundException if user does not exist
   * @throws BadRequestException if attempting self-deletion
   * @throws InternalServerErrorException if database operation fails
   */
  async remove(id: number, currentUserId: number) {
    try {
      this.logger.debug(`Deleting user with ID: ${id}`);

      // Prevent self-deletion
      if (id === currentUserId) {
        this.logger.warn(`User ${currentUserId} attempted to delete themselves`);
        throw new BadRequestException('You cannot delete your own account');
      }

      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        this.logger.warn(`Attempted to delete non-existent user with ID: ${id}`);
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      // Delete user
      await this.prisma.user.delete({
        where: { id },
      });

      this.logger.log(`Successfully deleted user: ${user.email}`);
      return { message: `User with ID ${id} has been deleted successfully` };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Error deleting user with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while deleting the user');
    }
  }

  /**
   * Searches for users by email (case-insensitive partial match).
   * Useful for finding users to assign to programs.
   * 
   * @param email - Email to search for (partial match)
   * @param limit - Maximum number of results (default: 10)
   * @returns Array of users matching the email (without passwords)
   * @throws InternalServerErrorException if database query fails
   */
  async searchByEmail(email: string, limit: number = 10) {
    try {
      this.logger.debug(`Searching users by email: ${email}`);

      const users = await this.prisma.user.findMany({
        where: {
          email: {
            contains: email,
            mode: 'insensitive',
          },
        },
        take: limit,
        orderBy: {
          email: 'asc',
        },
        include: {
          program: true,
        },
      });

      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);

      this.logger.log(`Successfully found ${usersWithoutPasswords.length} users matching email: ${email}`);
      return usersWithoutPasswords;
    } catch (error) {
      this.logger.error(`Error searching users by email: ${email}`, error);
      throw new InternalServerErrorException('An error occurred while searching users');
    }
  }
}

