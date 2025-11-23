import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * Authentication Controller.
 * Handles authentication-related endpoints.
 * 
 * Endpoints:
 * - POST /auth/login - User login (public)
 * - GET /auth/me - Get current user profile (protected)
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  /**
   * User login endpoint.
   * Validates credentials and returns JWT access token.
   * 
   * @param loginDto - Login credentials (email and password)
   * @param req - Request object with user attached by LocalStrategy
   * @returns AuthResponseDto containing access_token
   */
  @Public() // Allow public access to login endpoint
  @UseGuards(AuthGuard('local')) // Use LocalStrategy to validate credentials
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticates a user with email and password, returns JWT access token',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns JWT access token',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  async login(@Body() loginDto: LoginDto, @Request() req): Promise<AuthResponseDto> {
    this.logger.log(`Login attempt for email: ${loginDto.email}`);
    
    // User is already validated by LocalStrategy and attached to req.user
    // Generate and return JWT token
    return this.authService.login(req.user);
  }

  /**
   * Get current user profile.
   * Requires valid JWT token in Authorization header.
   * 
   * @param user - Current user object from JwtStrategy
   * @returns User object without password
   */
  @UseGuards(JwtAuthGuard) // Protect this endpoint
  @Get('me')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the profile of the currently authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    schema: {
      example: {
        id: 1,
        email: 'admin@example.com',
        fullName: 'Administrator',
        role: 'ADMIN',
        enrollments: [],
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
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
  async getProfile(@CurrentUser() user: any) {
    this.logger.log(`Profile request for user: ${user.email}`);
    return user;
  }
}

