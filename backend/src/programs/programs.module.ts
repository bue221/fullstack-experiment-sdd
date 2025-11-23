import { Module } from '@nestjs/common';
import { ProgramsController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Programs Module.
 * Provides program management functionality.
 * 
 * All routes in ProgramsController are protected by JwtAuthGuard.
 */
@Module({
  imports: [PrismaModule],
  controllers: [ProgramsController],
  providers: [ProgramsService],
})
export class ProgramsModule {}

