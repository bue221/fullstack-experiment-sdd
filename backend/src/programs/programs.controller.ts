import { Controller, Get, UseGuards, Logger, Request } from '@nestjs/common';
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
@Controller('programs')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class ProgramsController {
  private readonly logger = new Logger(ProgramsController.name);

  constructor(private readonly programsService: ProgramsService) {}

  /**
   * Get all programs.
   * Requires valid JWT token in Authorization header.
   * 
   * @param req - Request object with user attached by JwtStrategy
   * @returns Array of programs
   * 
   * @example
   * GET /programs
   * Authorization: Bearer <token>
   * 
   * Response (401 if no token):
   * {
   *   "statusCode": 401,
   *   "message": "Unauthorized"
   * }
   * 
   * Response (200 with token):
   * [
   *   {
   *     "id": 1,
   *     "name": "Full Stack Development Bootcamp",
   *     "description": "...",
   *     "startDate": "2024-03-01T00:00:00.000Z",
   *     "status": "ACTIVE"
   *   }
   * ]
   */
  @Get()
  async findAll(@Request() req: ExpressRequest & { user: any }) {
    this.logger.log(`Fetching programs for user: ${req.user.email}`);
    return this.programsService.findAll();
  }
}

