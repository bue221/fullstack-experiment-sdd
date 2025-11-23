import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Programs Service.
 * Handles business logic for program operations.
 */
@Injectable()
export class ProgramsService {
  private readonly logger = new Logger(ProgramsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Retrieve all programs from database.
   * 
   * @returns Array of all programs
   * @throws InternalServerErrorException if database query fails
   */
  async findAll() {
    try {
      this.logger.debug('Fetching all programs');

      const programs = await this.prisma.program.findMany({
        orderBy: {
          createdAt: 'desc',
        },
      });

      this.logger.log(`Successfully fetched ${programs.length} programs`);
      return programs;
    } catch (error) {
      this.logger.error('Error fetching programs', error);
      throw new InternalServerErrorException('An error occurred while fetching programs');
    }
  }
}

