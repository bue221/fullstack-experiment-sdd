import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from './guards/roles.guard';

/**
 * Users Module.
 * Provides user management functionality with role-based access control.
 * 
 * All routes in UsersController are protected by:
 * - JwtAuthGuard: Requires valid JWT token
 * - RolesGuard: Requires specific user roles
 */
@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [UsersService, RolesGuard],
  exports: [UsersService], // Export service if needed by other modules
})
export class UsersModule {}

