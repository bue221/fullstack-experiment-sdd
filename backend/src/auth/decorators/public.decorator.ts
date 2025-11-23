import { SetMetadata } from '@nestjs/common';

/**
 * Public route decorator.
 * Marks a route as public, bypassing JWT authentication.
 * 
 * Usage:
 * @Public()
 * @Get('/public-route')
 * export class PublicController {
 *   // This route will be accessible without authentication
 * }
 */
export const Public = () => SetMetadata('isPublic', true);

