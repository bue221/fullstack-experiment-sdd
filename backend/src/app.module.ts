import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProgramsModule } from './programs/programs.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';

@Module({
  imports: [
    // ConfigModule for environment variables management
    // isGlobal makes it available throughout the application without re-importing
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig],
      envFilePath: ['.env.local', '.env'],
    }),
    // PrismaModule for database access
    PrismaModule,
    // AuthModule for authentication functionality
    AuthModule,
    // ProgramsModule for program management (protected routes example)
    ProgramsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global JWT guard - all routes are protected by default
    // Use @Public() decorator to allow public access
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
