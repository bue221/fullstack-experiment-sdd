import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
    ApiQuery,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from '../generated/prisma/enums';
import { Roles } from './decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RolesGuard } from './guards/roles.guard';
import { UsersService } from './users.service';

/**
 * Users Controller.
 * Handles user management endpoints with role-based access control.
 * 
 * Security Rules:
 * - All endpoints require JWT authentication
 * - Create, Update, Delete: Only ADMIN
 * - List all: Only ADMIN
 * - Get by ID: ADMIN or the user themselves
 * 
 * Endpoints:
 * - POST /users - Create user (ADMIN only)
 * - GET /users - List all users with pagination (ADMIN only)
 * - GET /users/:id - Get user by ID (ADMIN or own user)
 * - PATCH /users/:id - Update user (ADMIN only)
 * - DELETE /users/:id - Delete user (ADMIN only)
 */
@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard) // Protect all routes with JWT and roles
export class UsersController {
    private readonly logger = new Logger(UsersController.name);

    constructor(private readonly usersService: UsersService) { }

    /**
     * Create a new user.
     * Only ADMIN can create users.
     */
    @Post()
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Create a new user',
        description: 'Creates a new user. Only ADMIN role can perform this action.',
    })
    @ApiResponse({
        status: 201,
        description: 'User created successfully',
        schema: {
            example: {
                id: 2,
                email: 'student@example.com',
                fullName: 'John Student',
                role: 'STUDENT',
                programId: 1,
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
        status: 403,
        description: 'Forbidden - Only ADMIN can create users',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Email already exists',
    })
    async create(@Body() createUserDto: CreateUserDto) {
        this.logger.log(`Creating new user: ${createUserDto.email}`);
        return this.usersService.create(createUserDto);
    }

    /**
     * Get all users with pagination and filtering.
     * Only ADMIN can list all users.
     */
    @Get()
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Get all users',
        description: 'Retrieves a paginated list of users with optional filtering. Only ADMIN role can perform this action.',
    })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiQuery({ name: 'role', required: false, enum: UserRole, description: 'Filter by role' })
    @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by email or full name' })
    @ApiQuery({ name: 'programId', required: false, type: Number, description: 'Filter by program ID' })
    @ApiResponse({
        status: 200,
        description: 'Users retrieved successfully',
        schema: {
            example: {
                items: [
                    {
                        id: 1,
                        email: 'admin@example.com',
                        fullName: 'Administrator',
                        role: 'ADMIN',
                        programId: null,
                    },
                ],
                total: 1,
                page: 1,
                limit: 10,
                totalPages: 1,
            },
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Only ADMIN can list all users',
    })
    async findAll(@Query() queryDto: QueryUsersDto) {
        this.logger.log(`Fetching users with filters: ${JSON.stringify(queryDto)}`);
        return this.usersService.findAll(queryDto);
    }

    /**
     * Get user by ID.
     * ADMIN can access any user, STUDENT can only access their own profile.
     */
    @Get(':id')
    @ApiOperation({
        summary: 'Get user by ID',
        description: 'Retrieves a user by ID. ADMIN can access any user, STUDENT can only access their own profile.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'User ID' })
    @ApiResponse({
        status: 200,
        description: 'User retrieved successfully',
        schema: {
            example: {
                id: 1,
                email: 'admin@example.com',
                fullName: 'Administrator',
                role: 'ADMIN',
                programId: null,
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
        status: 403,
        description: 'Forbidden - Can only access own profile if not ADMIN',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    async findOne(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() currentUser: any,
    ) {
        // Allow access if ADMIN or if accessing own profile
        if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
            this.logger.warn(
                `User ${currentUser.email} (ID: ${currentUser.id}) attempted to access user ${id}`,
            );
            throw new ForbiddenException('You can only access your own profile');
        }

        this.logger.log(`Fetching user with ID: ${id}`);
        return this.usersService.findOne(id);
    }

    /**
     * Update user by ID.
     * Only ADMIN can update users.
     */
    @Patch(':id')
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Update user by ID',
        description: 'Updates a user by ID. Only ADMIN role can perform this action. All fields are optional.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'User ID' })
    @ApiResponse({
        status: 200,
        description: 'User updated successfully',
        schema: {
            example: {
                id: 1,
                email: 'admin@example.com',
                fullName: 'Updated Name',
                role: 'ADMIN',
                programId: null,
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
        status: 403,
        description: 'Forbidden - Only ADMIN can update users',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Email already exists',
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        this.logger.log(`Updating user with ID: ${id}`);
        return this.usersService.update(id, updateUserDto);
    }

    /**
     * Delete user by ID.
     * Only ADMIN can delete users.
     * Users cannot delete themselves.
     */
    @Delete(':id')
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Delete user by ID',
        description: 'Deletes a user by ID. Only ADMIN role can perform this action. Users cannot delete themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'User ID to delete' })
    @ApiResponse({
        status: 200,
        description: 'User deleted successfully',
        schema: {
            example: {
                message: 'User with ID 2 has been deleted successfully',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Cannot delete own account',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Only ADMIN can delete users',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    async remove(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() currentUser: any,
    ) {
        this.logger.log(`Deleting user with ID: ${id}`);
        return this.usersService.remove(id, currentUser.id);
    }

    /**
     * Search users by email.
     * Useful for finding users to assign to programs.
     * Only ADMIN can search users.
     */
    @Get('search/email')
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Search users by email',
        description: 'Searches for users by email (case-insensitive partial match). Useful for finding users to assign to programs. Only ADMIN role can perform this action.',
    })
    @ApiQuery({ name: 'email', required: true, type: String, description: 'Email to search for (partial match)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Maximum number of results (default: 10)' })
    @ApiResponse({
        status: 200,
        description: 'Users found successfully',
        schema: {
            example: [
                {
                    id: 2,
                    email: 'student@example.com',
                    fullName: 'John Student',
                    role: 'STUDENT',
                    programId: null,
                },
            ],
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Only ADMIN can search users',
    })
    async searchByEmail(
        @Query('email') email: string,
        @Query('limit') limit?: number,
    ) {
        if (!email) {
            throw new BadRequestException('Email query parameter is required');
        }
        this.logger.log(`Searching users by email: ${email}`);
        return this.usersService.searchByEmail(email, limit ? parseInt(limit.toString(), 10) : 10);
    }
}

