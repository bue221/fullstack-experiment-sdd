import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Current User Decorator.
 * Extracts user object from request.
 * 
 * Usage:
 * @Get('/profile')
 * getProfile(@CurrentUser() user: User) {
 *   return user;
 * }
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

