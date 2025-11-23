import {
  Injectable,
  UnauthorizedException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

/**
 * Authentication Service.
 * Handles user authentication, password validation, and JWT token generation.
 * 
 * Responsibilities:
 * - Validate user credentials (email and password)
 * - Generate JWT tokens for authenticated users
 * - Verify JWT payloads for protected routes
 * - Hash and compare passwords securely using bcrypt
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Validates user credentials during login.
   * Compares provided password with hashed password stored in database.
   * 
   * @param email - User email
   * @param password - User password (plain text)
   * @returns User object without password if valid, null otherwise
   * @throws InternalServerErrorException if database query fails
   */
  async validateUser(email: string, password: string): Promise<any> {
    try {
      this.logger.debug(`Validating user credentials for email: ${email}`);

      const user = await this.prisma.user.findUnique({
        where: { email },
        include: {
          enrollments: {
            include: {
              program: true,
            },
          },
        },
      });

      if (!user) {
        this.logger.debug(`User not found for email: ${email}`);
        return null;
      }

      // Compare provided password with hashed password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        this.logger.debug(`Invalid password for email: ${email}`);
        return null;
      }

      // Return user object without password
      const { password: _, ...result } = user;
      return result;
    } catch (error) {
      this.logger.error(`Error validating user credentials for email: ${email}`, error);
      throw new InternalServerErrorException('An error occurred during authentication');
    }
  }

  /**
   * Validates JWT payload and retrieves user from database.
   * Called by JwtStrategy to ensure user still exists and is valid.
   * 
   * @param payload - Decoded JWT payload (contains sub: userId, email, role)
   * @returns User object without password if valid, null otherwise
   * @throws InternalServerErrorException if database query fails
   */
  async validateJwtPayload(payload: any): Promise<any> {
    try {
      this.logger.debug(`Validating JWT payload for user ID: ${payload.sub}`);

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          enrollments: {
            include: {
              program: true,
            },
          },
        },
      });

      if (!user) {
        this.logger.debug(`User not found for JWT payload user ID: ${payload.sub}`);
        return null;
      }

      // Return user object without password
      const { password: _, ...result } = user;
      return result;
    } catch (error) {
      this.logger.error(
        `Error validating JWT payload for user ID: ${payload.sub}`,
        error,
      );
      throw new InternalServerErrorException('An error occurred during token validation');
    }
  }

  /**
   * Generates JWT access token for authenticated user.
   * 
   * @param user - User object (without password)
   * @returns Object containing access_token
   */
  async login(user: any): Promise<AuthResponseDto> {
    try {
      this.logger.debug(`Generating JWT token for user: ${user.email}`);

      // Create JWT payload
      const payload = {
        sub: user.id, // Subject (user ID)
        email: user.email,
        role: user.role,
      };

      // Generate JWT token
      const access_token = this.jwtService.sign(payload);

      this.logger.log(`Successfully generated JWT token for user: ${user.email}`);

      return {
        access_token,
      };
    } catch (error) {
      this.logger.error(`Error generating JWT token for user: ${user.email}`, error);
      throw new InternalServerErrorException('An error occurred during token generation');
    }
  }
}

