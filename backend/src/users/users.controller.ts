import {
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
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard) // Protect all routes with JWT and roles
export class UsersController {
    private readonly logger = new Logger(UsersController.name);

    constructor(private readonly usersService: UsersService) { }

    /**
     * Create a new user.
     * Only ADMIN can create users.
     * 
     * @param createUserDto - User data
     * @returns Created user without password
     * 
     * @example
     * POST /users
     * Authorization: Bearer <admin-token>
     * {
     *   "email": "newuser@example.com",
     *   "fullName": "New User",
     *   "password": "password123",
     *   "role": "STUDENT",
     *   "programId": 1
     * }
     */
    @Post()
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createUserDto: CreateUserDto) {
        this.logger.log(`Creating new user: ${createUserDto.email}`);
        return this.usersService.create(createUserDto);
    }

    /**
     * Get all users with pagination and filtering.
     * Only ADMIN can list all users.
     * 
     * @param queryDto - Query parameters for pagination and filtering
     * @returns Paginated list of users
     * 
     * @example
     * GET /users?page=1&limit=10&role=STUDENT&search=john
     * Authorization: Bearer <admin-token>
     */
    @Get()
    @Roles(UserRole.ADMIN)
    async findAll(@Query() queryDto: QueryUsersDto) {
        this.logger.log(`Fetching users with filters: ${JSON.stringify(queryDto)}`);
        return this.usersService.findAll(queryDto);
    }

    /**
     * Get user by ID.
     * ADMIN can access any user, STUDENT can only access their own profile.
     * 
     * @param id - User ID
     * @param currentUser - Current authenticated user
     * @returns User object without password
     * 
     * @example
     * GET /users/1
     * Authorization: Bearer <token>
     */
    @Get(':id')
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
     * 
     * @param id - User ID
     * @param updateUserDto - User data to update
     * @returns Updated user without password
     * 
     * @example
     * PATCH /users/1
     * Authorization: Bearer <admin-token>
     * {
     *   "fullName": "Updated Name",
     *   "role": "ADMIN"
     * }
     */
    @Patch(':id')
    @Roles(UserRole.ADMIN)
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
     * 
     * @param id - User ID to delete
     * @param currentUser - Current authenticated user
     * @returns Success message
     * 
     * @example
     * DELETE /users/1
     * Authorization: Bearer <admin-token>
     */
    @Delete(':id')
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.OK)
    async remove(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() currentUser: any,
    ) {
        this.logger.log(`Deleting user with ID: ${id}`);
        return this.usersService.remove(id, currentUser.id);
    }
}

