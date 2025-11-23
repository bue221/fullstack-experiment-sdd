import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * PrismaModule provides database access through Prisma ORM.
 * 
 * This module is marked as @Global() to make PrismaService available
 * throughout the entire application without needing to import it in every module.
 * This follows the DRY principle and ensures a single database connection instance.
 * 
 * The module follows the Single Responsibility Principle by only managing
 * database connectivity concerns.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}

