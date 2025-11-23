import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { SignOptions } from 'jsonwebtoken';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PrismaModule } from '../prisma/prisma.module';
import jwtConfig from '../config/jwt.config';

/**
 * Authentication Module.
 * Provides authentication functionality using Passport with Local and JWT strategies.
 * 
 * Exports:
 * - AuthService: For authentication logic
 * - JwtAuthGuard: For protecting routes
 * - JwtModule: For JWT token operations
 */
@Module({
  imports: [
    // Prisma module for database access
    PrismaModule,
    
    // Passport module for authentication strategies
    PassportModule,
    
    // JWT module configuration
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<JwtModuleOptions> => {
        const secret = configService.get<string>('jwt.secret');
        const expiresIn = configService.get<string>('jwt.expiresIn');

        // Validate that required configuration values are present
        if (!secret) {
          throw new Error('JWT_SECRET is required but not configured');
        }

        if (!expiresIn) {
          throw new Error('JWT_EXPIRES_IN is required but not configured');
        }

        const signOptions: SignOptions = {
          expiresIn: expiresIn as SignOptions['expiresIn'],
        };

        return {
          secret,
          signOptions,
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}

