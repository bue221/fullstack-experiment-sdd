import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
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
   * Automatically assigns the current user as the owner.
   * 
   * @param createProgramDto - Program data for creation
   * @param ownerId - ID of the user creating the program (from JWT token)
   * @returns Created program
   * @throws BadRequestException if start date is not in the future
   * @throws InternalServerErrorException if database operation fails
   */
  async create(createProgramDto: CreateProgramDto, ownerId: number) {
    try {
      this.logger.debug(`Creating program: ${createProgramDto.name} for owner: ${ownerId}`);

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
      // Automatically assign ownerId from authenticated user
      const program = await this.prisma.program.create({
        data: {
          name: createProgramDto.name,
          description: createProgramDto.description || null,
          startDate: createProgramDto.startDate,
          status: createProgramDto.status || ProgramStatus.ACTIVE,
          ownerId: ownerId, // Assign current user as owner
        },
      });

      this.logger.log(`Successfully created program: ${program.name} (ID: ${program.id}) for owner: ${ownerId}`);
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
   * Only returns programs owned by the specified user (data isolation).
   * 
   * @param queryDto - Query parameters for pagination and filtering
   * @param ownerId - ID of the user requesting programs (from JWT token)
   * @returns Object containing data array and meta information
   * @throws InternalServerErrorException if database query fails
   */
  async findAll(queryDto: QueryProgramsDto, ownerId: number) {
    try {
      const { page = 1, limit = 10, status, name } = queryDto;
      const skip = (page - 1) * limit;

      this.logger.debug(`Fetching programs for owner: ${ownerId} - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ status, name })}`);

      // Build where clause for filtering
      // Always filter by ownerId to ensure data isolation
      const where: any = {
        ownerId: ownerId, // Only show programs owned by the current user
      };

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

      this.logger.log(`Successfully fetched ${programs.length} programs out of ${total} total for owner: ${ownerId}`);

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
   * Allows access if user is the owner (ADMIN) or if user is enrolled in the program (STUDENT).
   * 
   * @param id - Program ID
   * @param userId - ID of the user requesting the program (from JWT token)
   * @param userRole - Role of the user requesting the program (from JWT token)
   * @returns Program object
   * @throws NotFoundException if program does not exist
   * @throws ForbiddenException if user is not the owner and not enrolled in the program
   * @throws InternalServerErrorException if database query fails
   */
  async findOne(id: number, userId: number, userRole: string) {
    try {
      this.logger.debug(`Fetching program with ID: ${id} by user: ${userId} (role: ${userRole})`);

      const program = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      // For ADMIN users: validate ownership (data isolation)
      if (userRole === 'ADMIN') {
        if (program.ownerId !== userId) {
          this.logger.warn(`Admin ${userId} attempted to view program ${id} owned by ${program.ownerId}`);
          throw new ForbiddenException('You do not have permission to view this program. Only the owner can access it.');
        }
      } else {
        const enrollment = await this.prisma.userProgram.findUnique({
          where: {
            userId_programId: {
              userId: userId,
              programId: id,
            },
          },
        });

        if (!enrollment) {
          this.logger.warn(`Student ${userId} attempted to view program ${id} they are not enrolled in`);
          throw new ForbiddenException('You do not have permission to view this program. You must be enrolled in the program to access it.');
        }
      }

      this.logger.log(`Successfully fetched program: ${program.name} by user: ${userId}`);
      return program;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Error fetching program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while fetching the program');
    }
  }

  /**
   * Updates a program by ID.
   * Validates start date if it's being updated.
   * Ensures only the owner can update the program.
   * 
   * @param id - Program ID
   * @param updateProgramDto - Program data for update
   * @param ownerId - ID of the user attempting to update (from JWT token)
   * @returns Updated program
   * @throws NotFoundException if program does not exist
   * @throws ForbiddenException if user is not the owner of the program
   * @throws BadRequestException if start date is not in the future (when updating)
   * @throws InternalServerErrorException if database operation fails
   */
  async update(id: number, updateProgramDto: UpdateProgramDto, ownerId: number) {
    try {
      this.logger.debug(`Updating program with ID: ${id} by owner: ${ownerId}`);

      // Check if program exists
      const existingProgram = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!existingProgram) {
        this.logger.warn(`Attempted to update non-existent program with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      // Validate ownership: only the owner can update the program
      if (existingProgram.ownerId !== ownerId) {
        this.logger.warn(`User ${ownerId} attempted to update program ${id} owned by ${existingProgram.ownerId}`);
        throw new ForbiddenException('You do not have permission to update this program. Only the owner can modify it.');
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

      this.logger.log(`Successfully updated program: ${program.name} by owner: ${ownerId}`);
      return program;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Error updating program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while updating the program');
    }
  }

  /**
   * Deletes a program by ID.
   * Ensures only the owner can delete the program.
   * 
   * @param id - Program ID to delete
   * @param ownerId - ID of the user attempting to delete (from JWT token)
   * @returns Success message
   * @throws NotFoundException if program does not exist
   * @throws ForbiddenException if user is not the owner of the program
   * @throws InternalServerErrorException if database operation fails
   */
  async remove(id: number, ownerId: number) {
    try {
      this.logger.debug(`Deleting program with ID: ${id} by owner: ${ownerId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id },
      });

      if (!program) {
        this.logger.warn(`Attempted to delete non-existent program with ID: ${id}`);
        throw new NotFoundException(`Program with ID ${id} not found`);
      }

      // Validate ownership: only the owner can delete the program
      if (program.ownerId !== ownerId) {
        this.logger.warn(`User ${ownerId} attempted to delete program ${id} owned by ${program.ownerId}`);
        throw new ForbiddenException('You do not have permission to delete this program. Only the owner can delete it.');
      }

      // Delete program
      await this.prisma.program.delete({
        where: { id },
      });

      this.logger.log(`Successfully deleted program: ${program.name} by owner: ${ownerId}`);
      return { message: `Program with ID ${id} has been deleted successfully` };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Error deleting program with ID: ${id}`, error);
      throw new InternalServerErrorException('An error occurred while deleting the program');
    }
  }

  /**
   * Enrolls a user to a program.
   * Validates that both the program and user exist, and that the user is not already enrolled.
   * Ensures only the owner can enroll users to their program.
   * 
   * @param programId - Program ID
   * @param enrollUserDto - Enrollment data containing userId
   * @param ownerId - ID of the user attempting to enroll (from JWT token)
   * @returns Updated user with program relationship
   * @throws NotFoundException if program or user does not exist
   * @throws ForbiddenException if user is not the owner of the program
   * @throws ConflictException if user is already enrolled in the program
   * @throws InternalServerErrorException if database operation fails
   */
  async enrollUser(programId: number, enrollUserDto: EnrollUserDto, ownerId: number) {
    try {
      const { userId } = enrollUserDto;
      this.logger.debug(`Enrolling user ${userId} to program ${programId} by owner: ${ownerId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id: programId },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${programId}`);
        throw new NotFoundException(`Program with ID ${programId} not found`);
      }

      // Validate ownership: only the owner can enroll users to their program
      if (program.ownerId !== ownerId) {
        this.logger.warn(`User ${ownerId} attempted to enroll users to program ${programId} owned by ${program.ownerId}`);
        throw new ForbiddenException('You do not have permission to enroll users to this program. Only the owner can manage enrollments.');
      }

      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.warn(`User not found with ID: ${userId}`);
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      const existingEnrollment = await this.prisma.userProgram.findUnique({
        where: {
          userId_programId: {
            userId: userId,
            programId: programId,
          },
        },
      });

      if (existingEnrollment) {
        this.logger.warn(`User ${userId} is already enrolled in program ${programId}`);
        throw new ConflictException(`User with ID ${userId} is already enrolled in program ${programId}`);
      }

      const enrollment = await this.prisma.userProgram.create({
        data: {
          userId: userId,
          programId: programId,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              role: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          program: true,
        },
      });

      this.logger.log(`Successfully enrolled user ${userId} to program ${programId} by owner: ${ownerId}`);
      return {
        ...enrollment.user,
        program: enrollment.program,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException || error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Error enrolling user ${enrollUserDto.userId} to program ${programId}`, error);
      throw new InternalServerErrorException('An error occurred while enrolling the user');
    }
  }

  /**
   * Retrieves all users enrolled in a specific program.
   * Ensures only the owner can view enrolled users.
   * 
   * @param programId - Program ID
   * @param ownerId - ID of the user requesting users (from JWT token)
   * @returns Array of users enrolled in the program (without passwords)
   * @throws NotFoundException if program does not exist
   * @throws ForbiddenException if user is not the owner of the program
   * @throws InternalServerErrorException if database query fails
   */
  async getUsersByProgram(programId: number, ownerId: number) {
    try {
      this.logger.debug(`Fetching users for program ${programId} by owner: ${ownerId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id: programId },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${programId}`);
        throw new NotFoundException(`Program with ID ${programId} not found`);
      }

      // Validate ownership: only the owner can view enrolled users
      if (program.ownerId !== ownerId) {
        this.logger.warn(`User ${ownerId} attempted to view users of program ${programId} owned by ${program.ownerId}`);
        throw new ForbiddenException('You do not have permission to view users of this program. Only the owner can access this information.');
      }

      const enrollments = await this.prisma.userProgram.findMany({
        where: {
          programId: programId,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              role: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      const users = enrollments.map((enrollment) => ({
        ...enrollment.user,
        enrollmentDate: enrollment.createdAt,
      }));

      this.logger.log(`Successfully fetched ${users.length} users for program ${programId} by owner: ${ownerId}`);
      return users;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Error fetching users for program ${programId}`, error);
      throw new InternalServerErrorException('An error occurred while fetching users for the program');
    }
  }

  /**
   * Unenrolls a user from a program.
   * Removes the enrollment relationship from the user_programs table.
   * Ensures only the owner can unenroll users from their program.
   * 
   * @param programId - Program ID
   * @param userId - User ID to unenroll
   * @param ownerId - ID of the user attempting to unenroll (from JWT token)
   * @returns Success message
   * @throws NotFoundException if program or user does not exist
   * @throws ForbiddenException if user is not the owner of the program
   * @throws BadRequestException if user is not enrolled in the program
   * @throws InternalServerErrorException if database operation fails
   */
  async unenrollUser(programId: number, userId: number, ownerId: number) {
    try {
      this.logger.debug(`Unenrolling user ${userId} from program ${programId} by owner: ${ownerId}`);

      // Check if program exists
      const program = await this.prisma.program.findUnique({
        where: { id: programId },
      });

      if (!program) {
        this.logger.warn(`Program not found with ID: ${programId}`);
        throw new NotFoundException(`Program with ID ${programId} not found`);
      }

      // Validate ownership: only the owner can unenroll users from their program
      if (program.ownerId !== ownerId) {
        this.logger.warn(`User ${ownerId} attempted to unenroll users from program ${programId} owned by ${program.ownerId}`);
        throw new ForbiddenException('You do not have permission to unenroll users from this program. Only the owner can manage enrollments.');
      }

      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.warn(`User not found with ID: ${userId}`);
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      const enrollment = await this.prisma.userProgram.findUnique({
        where: {
          userId_programId: {
            userId: userId,
            programId: programId,
          },
        },
      });

      if (!enrollment) {
        this.logger.warn(`User ${userId} is not enrolled in program ${programId}`);
        throw new BadRequestException(`User with ID ${userId} is not enrolled in program ${programId}`);
      }

      await this.prisma.userProgram.delete({
        where: {
          userId_programId: {
            userId: userId,
            programId: programId,
          },
        },
      });

      this.logger.log(`Successfully unenrolled user ${userId} from program ${programId} by owner: ${ownerId}`);
      return { message: `User with ID ${userId} has been successfully unenrolled from program ${programId}` };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Error unenrolling user ${userId} from program ${programId}`, error);
      throw new InternalServerErrorException('An error occurred while unenrolling the user');
    }
  }
}

