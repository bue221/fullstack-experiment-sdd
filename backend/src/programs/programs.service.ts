import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { EnrollUserDto } from './dto/enroll-user.dto';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramStatus } from '../generated/prisma/enums';

/**
 * Programs Service.
 * Handles business logic for program operations with validation and error handling.
 * 
 * Responsibilities:
 * - Create programs with date validation
 * - Update programs with validation
 * - Delete programs
 * - List programs with pagination
 * - Validate start date is in the future
 */
@Injectable()
export class ProgramsService {
  private readonly logger = new Logger(ProgramsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Creates a new program.
   * Validates that start date is in the future.
   * 
   * @param createProgramDto - Program data for creation
   * @returns Created program
   * @throws BadRequestException if start date is not in the future
   * @throws InternalServerErrorException if database operation fails
   */
  async create(createProgramDto: CreateProgramDto) {
    try {
      this.logger.debug(`Creating program: ${createProgramDto.name}`);

      // Validate start date is in the future
      const now = new Date();
      const startDate = new Date(createProgramDto.startDate);
      
      // Set time to 00:00:00 for date-only comparison
      now.setHours(0, 0, 0, 0);
      startDate.setHours(0, 0, 0, 0);

      if (startDate <= now) {
        this.logger.warn(`Attempted to create program with start date in the past: ${createProgramDto.startDate}`);
        throw new BadRequestException('Start date must be greater than the current date');
      }

      // Create program with default status if not provided
      const program = await this.prisma.program.create({
        data: {
          name: createProgramDto.name,
          description: createProgramDto.description || null,
          startDate: createProgramDto.startDate,
          status: createProgramDto.status || ProgramStatus.ACTIVE,
        },
      });

      this.logger.log(`Successfully created program: ${program.name} (ID: ${program.id})`);
      return program;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Error creating program: ${createProgramDto.name}`, error);
      throw new InternalServerErrorException('An error occurred while creating the program');
    }
  }

  /**
   * Retrieves all programs with pagination and advanced filtering.
   * Supports filtering by status and name (case-insensitive partial match).
   * 
   * @param queryDto - Query parameters for pagination and filtering
   * @returns Object containing data array and meta information
   * @throws InternalServerErrorException if database query fails
   */
  async findAll(queryDto: QueryProgramsDto) {
    try {
      const { page = 1, limit = 10, status, name } = queryDto;
      const skip = (page - 1) * limit;

      this.logger.debug(`Fetching programs - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ status, name })}`);

      // Build where clause for filtering
      const where: any = {};

      if (status) {
        where.status = status;
      }

      if (name) {
        where.name = {
          contains: name,
          mode: 'insensitive',
        };
      }

      // Fetch programs and total count in parallel
      const [programs, total] = await Promise.all([
        this.prisma.program.findMany({
          where,
          skip,
          take: limit,
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.program.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      this.logger.log(`Successfully fetched ${programs.length} programs out of ${total} total`);

      // Return standardized response format
      return {
        data: programs,
        meta: {
          total,
          page,
          lastPage: totalPages,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching programs', error);
      throw new InternalServerErrorException('An error occurred while fetching programs');
    }
  }

  /**
   * Retrieves a single program by ID.
   * 
   * @param id - Program ID
   * @returns Program object
   * @throws NotFoundException if program does not exist
   * @throws InternalServerErrorException if database query fails
   */
  async findOne(id: number) {
    try {
      this.logger.debug(`Fetching program with ID: ${id}`);

      const program = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      this.logger.log(`Successfully fetched program: ${program.name}`);
      return program;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`Error fetching program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while fetching the program');
    }
  }

  /**
   * Updates a program by ID.
   * Validates start date if it's being updated.
   * 
   * @param id - Program ID
   * @param updateProgramDto - Program data for update
   * @returns Updated program
   * @throws NotFoundException if program does not exist
   * @throws BadRequestException if start date is not in the future (when updating)
   * @throws InternalServerErrorException if database operation fails
   */
  async update(id: number, updateProgramDto: UpdateProgramDto) {
    try {
      this.logger.debug(`Updating program with ID: ${id}`);

      // Check if program exists
      const existingProgram = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!existingProgram) {
        this.logger.warn(`Attempted to update non-existent program with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      // Validate start date if it's being updated
      if (updateProgramDto.startDate) {
        const now = new Date();
        const startDate = new Date(updateProgramDto.startDate);
        
        // Set time to 00:00:00 for date-only comparison
        now.setHours(0, 0, 0, 0);
        startDate.setHours(0, 0, 0, 0);

        if (startDate <= now) {
          this.logger.warn(`Attempted to update program with start date in the past: ${updateProgramDto.startDate}`);
          throw new BadRequestException('Start date must be greater than the current date');
        }
      }

      // Update program
      const program = await this.prisma.program.update({
        where: { id },
        data: updateProgramDto,
      });

      this.logger.log(`Successfully updated program: ${program.name}`);
      return program;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Error updating program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while updating the program');
    }
  }

  /**
   * Deletes a program by ID.
   * 
   * @param id - Program ID to delete
   * @returns Success message
   * @throws NotFoundException if program does not exist
   * @throws InternalServerErrorException if database operation fails
   */
  async remove(id: number) {
    try {
      this.logger.debug(`Deleting program with ID: ${id}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!program) {
        this.logger.warn(`Attempted to delete non-existent program with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      // Delete program
      await this.prisma.program.delete({
        where: { id },
      });

      this.logger.log(`Successfully deleted program: ${program.name}`);
      return { message: `Program with ID ${id} has been deleted successfully` };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`Error deleting program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while deleting the program');
    }
  }

  /**
   * Enrolls a user to a program.
   * Validates that both the program and user exist, and that the user is not already enrolled.
   * 
   * @param programId - Program ID
   * @param enrollUserDto - Enrollment data containing userId
   * @returns Updated user with program relationship
   * @throws NotFoundException if program or user does not exist
   * @throws ConflictException if user is already enrolled in the program
   * @throws InternalServerErrorException if database operation fails
   */
  async enrollUser(programId: number, enrollUserDto: EnrollUserDto) {
    try {
      const { userId } = enrollUserDto;
      this.logger.debug(`Enrolling user ${userId} to program ${programId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id: programId },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${programId}`);
        throw new NotFoundException(`Program with ID ${programId} not found`);
      }

      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.warn(`User not found with ID: ${userId}`);
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Check if user is already enrolled in this program
      if (user.programId === programId) {
        this.logger.warn(`User ${userId} is already enrolled in program ${programId}`);
        throw new ConflictException(`User with ID ${userId} is already enrolled in program ${programId}`);
      }

      // Update user's program assignment
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          programId: programId,
        },
        include: {
          program: true,
        },
      });

      // Remove password from response
      const { password, ...result } = updatedUser;

      this.logger.log(`Successfully enrolled user ${userId} to program ${programId}`);
      return result;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }

      this.logger.error(`Error enrolling user ${enrollUserDto.userId} to program ${programId}`, error);
      throw new InternalServerErrorException('An error occurred while enrolling the user');
    }
  }

  /**
   * Retrieves all users enrolled in a specific program.
   * 
   * @param programId - Program ID
   * @returns Array of users enrolled in the program (without passwords)
   * @throws NotFoundException if program does not exist
   * @throws InternalServerErrorException if database query fails
   */
  async getUsersByProgram(programId: number) {
    try {
      this.logger.debug(`Fetching users for program ${programId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id: programId },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${programId}`);
        throw new NotFoundException(`Program with ID ${programId} not found`);
      }

      // Fetch all users enrolled in the program
      const users = await this.prisma.user.findMany({
        where: {
          programId: programId,
        },
        include: {
          program: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);

      this.logger.log(`Successfully fetched ${usersWithoutPasswords.length} users for program ${programId}`);
      return usersWithoutPasswords;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`Error fetching users for program ${programId}`, error);
      throw new InternalServerErrorException('An error occurred while fetching users for the program');
    }
  }
}

