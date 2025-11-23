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
   * 
   * @example
   * POST /auth/login
   * {
   *   "email": "user@example.com",
   *   "password": "password123"
   * }
   * 
   * Response:
   * {
   *   "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   * }
   */
  @Public() // Allow public access to login endpoint
  @UseGuards(AuthGuard('local')) // Use LocalStrategy to validate credentials
  @Post('login')
  @HttpCode(HttpStatus.OK)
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
   * 
   * @example
   * GET /auth/me
   * Authorization: Bearer <token>
   * 
   * Response:
   * {
   *   "id": 1,
   *   "email": "user@example.com",
   *   "fullName": "User Name",
   *   "role": "ADMIN",
   *   ...
   * }
   */
  @UseGuards(JwtAuthGuard) // Protect this endpoint
  @Get('me')
  async getProfile(@CurrentUser() user: any) {
    this.logger.log(`Profile request for user: ${user.email}`);
    return user;
  }
}

