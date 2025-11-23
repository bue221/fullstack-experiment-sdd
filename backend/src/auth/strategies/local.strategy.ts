import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthService } from '../auth.service';

/**
 * Local authentication strategy for Passport.
 * Validates user credentials (email and password) during login.
 * 
 * This strategy is used by the @UseGuards(AuthGuard('local')) decorator
 * on the login endpoint.
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(LocalStrategy.name);

  constructor(private authService: AuthService) {
    // Customize field names to use 'email' instead of 'username'
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  /**
   * Validates user credentials.
   * Called automatically by Passport when @UseGuards(AuthGuard('local')) is used.
   * 
   * @param email - User email
   * @param password - User password
   * @returns User object if credentials are valid
   * @throws UnauthorizedException if credentials are invalid
   */
  async validate(email: string, password: string): Promise<any> {
    this.logger.debug(`Attempting to validate credentials for email: ${email}`);

    const user = await this.authService.validateUser(email, password);

    if (!user) {
      this.logger.warn(`Failed authentication attempt for email: ${email}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    this.logger.log(`Successfully authenticated user: ${email}`);
    // Return user object that will be attached to request.user
    return user;
  }
}

