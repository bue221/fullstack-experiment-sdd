import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

/**
 * JWT Authentication Guard.
 * Protects routes by requiring valid JWT token in Authorization header.
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard)
 * @Get('/protected-route')
 * 
 * Can be combined with @Public() decorator to allow public access:
 * @Public()
 * @Get('/public-route')
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Determines if route should be public (skip authentication).
   * Checks for @Public() decorator using Reflector.
   * 
   * @param context - Execution context containing request metadata
   * @returns true if route is public, false otherwise
   */
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    // Check if route has @Public() decorator
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Skip authentication for public routes
    if (isPublic) {
      return true;
    }

    // Otherwise, use default JWT authentication
    return super.canActivate(context);
  }
}

