import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateProgramDto } from './dto/create-program.dto';
import { EnrollUserDto } from './dto/enroll-user.dto';
import { QueryProgramsDto } from './dto/query-programs.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramsService } from './programs.service';

/**
 * Programs Controller.
 * Handles program management endpoints with CRUD operations, enrollment, and filtering.
 * 
 * Security Rules:
 * - All endpoints require JWT authentication
 * 
 * Endpoints:
 * - GET /programs - List all programs with pagination and filtering (status, name)
 * - POST /programs/:id/enroll - Enroll a user to a program
 * - GET /programs/:id/users - Get all users enrolled in a program
 * - GET /programs/:id - Get program by ID
 * - POST /programs - Create program
 * - PUT /programs/:id - Update program (full update)
 * - PATCH /programs/:id - Update program (partial update)
 * - DELETE /programs/:id - Delete program
 */
@ApiTags('programs')
@ApiBearerAuth('JWT-auth')
@Controller('programs')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class ProgramsController {
  private readonly logger = new Logger(ProgramsController.name);

  constructor(private readonly programsService: ProgramsService) { }

  /**
   * Get all programs with pagination and advanced filtering.
   * Requires valid JWT token in Authorization header.
   * 
   * Supports filtering by:
   * - status: Filter by program status (ACTIVE, INACTIVE, ARCHIVED)
   * - name: Filter by program name (case-insensitive partial match)
   */
  @Get()
  @ApiOperation({
    summary: 'Get all programs with filtering',
    description: 'Retrieves a paginated and filtered list of programs. Supports filtering by status and name. Requires valid JWT authentication.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'], description: 'Filter by program status' })
  @ApiQuery({ name: 'name', required: false, type: String, description: 'Filter by program name (case-insensitive partial match)' })
  @ApiResponse({
    status: 200,
    description: 'Programs retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: 1,
            name: 'Full Stack Development Bootcamp',
            description: 'Intensive bootcamp covering frontend and backend technologies',
            startDate: '2024-06-01T00:00:00.000Z',
            status: 'ACTIVE',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
          },
        ],
        meta: {
          total: 50,
          page: 1,
          lastPage: 5,
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  async findAll(
    @Query() queryDto: QueryProgramsDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Fetching programs with pagination: page=${queryDto.page}, limit=${queryDto.limit}, filters: ${JSON.stringify({ status: queryDto.status, name: queryDto.name })} for user: ${user.id}`);
    return this.programsService.findAll(queryDto, user.id);
  }

  /**
   * Enroll a user to a program.
   * Requires valid JWT token in Authorization header.
   * Validates that the user exists and is not already enrolled.
   * 
   * IMPORTANT: This route must be defined before the generic :id route to avoid routing conflicts.
   */
  @Post(':id/enroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Enroll a user to a program',
    description: 'Enrolls a user to a program by ID. Validates that both the program and user exist, and that the user is not already enrolled. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiResponse({
    status: 200,
    description: 'User enrolled successfully',
    schema: {
      example: {
        id: 1,
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        role: 'STUDENT',
        programId: 1,
        program: {
          id: 1,
          name: 'Full Stack Development Bootcamp',
          description: 'Intensive bootcamp covering frontend and backend technologies',
          startDate: '2024-06-01T00:00:00.000Z',
          status: 'ACTIVE',
        },
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program or user not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - User is already enrolled in the program',
  })
  async enrollUser(
    @Param('id', ParseIntPipe) programId: number,
    @Body() enrollUserDto: EnrollUserDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Enrolling user ${enrollUserDto.userId} to program ${programId} by owner: ${user.id}`);
    return this.programsService.enrollUser(programId, enrollUserDto, user.id);
  }

  /**
   * Get all users enrolled in a program.
   * Requires valid JWT token in Authorization header.
   * 
   * IMPORTANT: This route must be defined before the generic :id route to avoid routing conflicts.
   */
  @Get(':id/users')
  @ApiOperation({
    summary: 'Get users enrolled in a program',
    description: 'Retrieves a list of all users enrolled in a specific program. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john.doe@example.com',
          role: 'STUDENT',
          programId: 1,
          program: {
            id: 1,
            name: 'Full Stack Development Bootcamp',
            description: 'Intensive bootcamp covering frontend and backend technologies',
            startDate: '2024-06-01T00:00:00.000Z',
            status: 'ACTIVE',
          },
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async getUsersByProgram(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Fetching users for program ${id} by owner: ${user.id}`);
    return this.programsService.getUsersByProgram(id, user.id);
  }

  /**
   * Unenroll a user from a program.
   * Requires valid JWT token in Authorization header.
   * Sets the user's programId to null, removing the enrollment relationship.
   * 
   * IMPORTANT: This route must be defined before the generic :id route to avoid routing conflicts.
   */
  @Delete(':id/enroll/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Unenroll a user from a program',
    description: 'Removes a user from a program by setting their programId to null. The user remains in the system but loses access to the program. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiParam({ name: 'userId', type: Number, description: 'User ID to unenroll' })
  @ApiResponse({
    status: 200,
    description: 'User unenrolled successfully',
    schema: {
      example: {
        message: 'User with ID 5 has been successfully unenrolled from program 1',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - User is not enrolled in the program',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only the program owner can unenroll users',
  })
  @ApiResponse({
    status: 404,
    description: 'Program or user not found',
  })
  async unenrollUser(
    @Param('id', ParseIntPipe) programId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Unenrolling user ${userId} from program ${programId} by owner: ${user.id}`);
    return this.programsService.unenrollUser(programId, userId, user.id);
  }

  /**
   * Get program by ID.
   * Requires valid JWT token in Authorization header.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get program by ID',
    description: 'Retrieves a program by ID. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiResponse({
    status: 200,
    description: 'Program retrieved successfully',
    schema: {
      example: {
        id: 1,
        name: 'Full Stack Development Bootcamp',
        description: 'Intensive bootcamp covering frontend and backend technologies',
        startDate: '2024-06-01T00:00:00.000Z',
        status: 'ACTIVE',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Fetching program with ID: ${id} by user: ${user.id} (role: ${user.role})`);
    return this.programsService.findOne(id, user.id, user.role);
  }

  /**
   * Create a new program.
   * Requires valid JWT token in Authorization header.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new program',
    description: 'Creates a new program. Name is required and start date must be in the future. Requires valid JWT authentication.',
  })
  @ApiResponse({
    status: 201,
    description: 'Program created successfully',
    schema: {
      example: {
        id: 1,
        name: 'Full Stack Development Bootcamp',
        description: 'Intensive bootcamp covering frontend and backend technologies',
        startDate: '2024-06-01T00:00:00.000Z',
        status: 'ACTIVE',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error or start date not in the future',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  async create(
    @Body() createProgramDto: CreateProgramDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Creating program: ${createProgramDto.name} for owner: ${user.id}`);
    return this.programsService.create(createProgramDto, user.id);
  }

  /**
   * Update program by ID (full update).
   * Requires valid JWT token in Authorization header.
   */
  @Put(':id')
  @ApiOperation({
    summary: 'Update program by ID (full update)',
    description: 'Updates a program by ID. All fields are required. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiResponse({
    status: 200,
    description: 'Program updated successfully',
    schema: {
      example: {
        id: 1,
        name: 'Updated Program Name',
        description: 'Updated description',
        startDate: '2024-07-01T00:00:00.000Z',
        status: 'ACTIVE',
        updatedAt: '2024-01-02T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error or start date not in the future',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProgramDto: UpdateProgramDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Updating program with ID: ${id} by owner: ${user.id}`);
    return this.programsService.update(id, updateProgramDto, user.id);
  }

  /**
   * Update program by ID (partial update).
   * Requires valid JWT token in Authorization header.
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Update program by ID (partial update)',
    description: 'Updates a program by ID. All fields are optional. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID' })
  @ApiResponse({
    status: 200,
    description: 'Program updated successfully',
    schema: {
      example: {
        id: 1,
        name: 'Updated Program Name',
        description: 'Updated description',
        startDate: '2024-07-01T00:00:00.000Z',
        status: 'ACTIVE',
        updatedAt: '2024-01-02T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error or start date not in the future',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async patch(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProgramDto: UpdateProgramDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Patching program with ID: ${id} by owner: ${user.id}`);
    return this.programsService.update(id, updateProgramDto, user.id);
  }

  /**
   * Delete program by ID.
   * Requires valid JWT token in Authorization header.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete program by ID',
    description: 'Deletes a program by ID. Requires valid JWT authentication.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Program ID to delete' })
  @ApiResponse({
    status: 200,
    description: 'Program deleted successfully',
    schema: {
      example: {
        message: 'Program with ID 1 has been deleted successfully',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Deleting program with ID: ${id} by owner: ${user.id}`);
    return this.programsService.remove(id, user.id);
  }
}

