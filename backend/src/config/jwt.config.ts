import { registerAs } from '@nestjs/config';

/**
 * JWT configuration factory.
 * Returns JWT configuration from environment variables.
 * 
 * Required environment variables:
 * - JWT_SECRET: Secret key for signing tokens
 * - JWT_EXPIRES_IN: Token expiration time (e.g., '1h', '7d')
 */
export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
}));

