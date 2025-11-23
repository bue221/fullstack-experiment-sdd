import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    const secretOrKey = configService.get<string>('jwt.secret');

    if (!secretOrKey) {
      throw new Error('JWT_SECRET is required but not configured');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey,
    });
  }

  async validate(payload: any) {
    this.logger.debug(`Validating JWT payload for user ID: ${payload.sub}`);

    const user = await this.authService.validateJwtPayload(payload);

    if (!user) {
      this.logger.warn(`Invalid JWT payload - user not found: ${payload.sub}`);
      throw new UnauthorizedException('Invalid token');
    }

    this.logger.log(`Successfully validated JWT for user: ${user.email}`);
    return user;
  }
}

