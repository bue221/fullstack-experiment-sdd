import { Injectable, OnModuleInit, OnModuleDestroy, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService provides database access through Prisma ORM.
 * Implements lifecycle hooks to ensure proper connection management:
 * - OnModuleInit: Connects to database when module initializes
 * - OnModuleDestroy: Disconnects from database when module is destroyed
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    const databaseUrl = configService.get<string>('database.url');
    
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not defined in configuration');
    }

    // Set DATABASE_URL environment variable for Prisma Client
    // Prisma Client reads from process.env.DATABASE_URL by default
    process.env.DATABASE_URL = databaseUrl;

    super({
      log: configService.get('NODE_ENV') === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
  }

  /**
   * Initializes Prisma connection on module initialization.
   * Ensures database connectivity before the application starts handling requests.
   */
  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connection established successfully');
    } catch (error) {
      this.logger.error('Failed to connect to database', error);
      throw error;
    }
  }

  /**
   * Closes Prisma connection on module destruction.
   * Ensures graceful shutdown and prevents connection leaks.
   */
  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('Database connection closed successfully');
    } catch (error) {
      this.logger.error('Error disconnecting from database', error);
      throw error;
    }
  }

  /**
   * Health check method to verify database connectivity.
   * @returns Promise<boolean> - true if database is accessible, false otherwise
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      this.logger.error('Database health check failed', error);
      return false;
    }
  }
}

