import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

/**
 * JWT authentication strategy for Passport.
 * Validates JWT tokens from Authorization header to protect routes.
 * 
 * This strategy is used by the @UseGuards(JwtAuthGuard) decorator
 * on protected endpoints.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    const secretOrKey = configService.get<string>('jwt.secret');

    // Validate that JWT secret is configured
    if (!secretOrKey) {
      throw new Error('JWT_SECRET is required but not configured');
    }

    super({
      // Extract JWT from Authorization header as Bearer token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Ignore token expiration (will be validated by Passport)
      ignoreExpiration: false,
      // Secret key for verifying token signature
      secretOrKey,
    });
  }

  /**
   * Validates JWT payload after token is verified.
   * Called automatically by Passport when @UseGuards(JwtAuthGuard) is used.
   * 
   * @param payload - Decoded JWT payload (contains sub: userId, email, role)
   * @returns User object that will be attached to request.user
   * @throws UnauthorizedException if user is not found or invalid
   */
  async validate(payload: any) {
    this.logger.debug(`Validating JWT payload for user ID: ${payload.sub}`);

    const user = await this.authService.validateJwtPayload(payload);

    if (!user) {
      this.logger.warn(`Invalid JWT payload - user not found: ${payload.sub}`);
      throw new UnauthorizedException('Invalid token');
    }

    this.logger.log(`Successfully validated JWT for user: ${user.email}`);
    // Return user object that will be attached to request.user
    return user;
  }
}

