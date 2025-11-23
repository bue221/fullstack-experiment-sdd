import { Controller, Get, UseGuards, Logger, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProgramsService } from './programs.service';
import type { Request as ExpressRequest } from 'express';

/**
 * Programs Controller (Example Protected Route).
 * Demonstrates route protection with JWT authentication.
 * 
 * All routes in this controller require valid JWT token in Authorization header.
 * 
 * Endpoints:
 * - GET /programs - List all programs (protected)
 */
@ApiTags('programs')
@ApiBearerAuth('JWT-auth')
@Controller('programs')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class ProgramsController {
  private readonly logger = new Logger(ProgramsController.name);

  constructor(private readonly programsService: ProgramsService) {}

  /**
   * Get all programs.
   * Requires valid JWT token in Authorization header.
   */
  @Get()
  @ApiOperation({
    summary: 'Get all programs',
    description: 'Retrieves a list of all programs. Requires valid JWT authentication.',
  })
  @ApiResponse({
    status: 200,
    description: 'Programs retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          name: 'Full Stack Development Bootcamp',
          description: 'Intensive bootcamp covering frontend and backend technologies',
          startDate: '2024-02-01T00:00:00.000Z',
          status: 'ACTIVE',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  async findAll(@Request() req: ExpressRequest & { user: any }) {
    this.logger.log(`Fetching programs for user: ${req.user.email}`);
    return this.programsService.findAll();
  }
}

