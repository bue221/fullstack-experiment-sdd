import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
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
   * Retrieves all programs with pagination.
   * 
   * @param queryDto - Query parameters for pagination
   * @returns Object containing programs array, total count, page, and limit
   * @throws InternalServerErrorException if database query fails
   */
  async findAll(queryDto: QueryProgramsDto) {
    try {
      const { page = 1, limit = 10 } = queryDto;
      const skip = (page - 1) * limit;

      this.logger.debug(`Fetching programs - page: ${page}, limit: ${limit}`);

      // Fetch programs and total count in parallel
      const [programs, total] = await Promise.all([
        this.prisma.program.findMany({
          skip,
          take: limit,
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.program.count(),
      ]);

      this.logger.log(`Successfully fetched ${programs.length} programs out of ${total} total`);

      return {
        items: programs,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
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
}

