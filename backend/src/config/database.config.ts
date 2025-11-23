import { registerAs } from '@nestjs/config';

/**
 * Database configuration factory.
 * Constructs DATABASE_URL from individual connection parameters if not provided directly.
 * This allows flexibility in configuration while maintaining a consistent connection string format.
 */
export default registerAs('database', () => {
  // If DATABASE_URL is explicitly provided, use it
  if (process.env.DATABASE_URL) {
    return {
      url: process.env.DATABASE_URL,
    };
  }

  // Otherwise, construct from individual parameters
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '5432', 10);
  const username = process.env.DB_USERNAME || 'postgres';
  const password = process.env.DB_PASSWORD || 'postgres';
  const database = process.env.DB_NAME || 'course_management';
  const schema = 'public';

  const url = `postgresql://${username}:${password}@${host}:${port}/${database}?schema=${schema}`;

  return {
    url,
    host,
    port,
    username,
    password,
    database,
    schema,
  };
});

