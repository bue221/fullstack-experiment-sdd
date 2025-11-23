import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../generated/prisma/enums';

/**
 * Data Transfer Object for updating a user.
 * All fields are optional - only provided fields will be updated.
 */
export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'User email address (must be unique if provided)',
    example: 'updated@example.com',
    type: String,
  })
  @IsOptional()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email?: string;

  @ApiPropertyOptional({
    description: 'User full name',
    example: 'Updated Name',
    type: String,
  })
  @IsOptional()
  @IsString({ message: 'Full name must be a string' })
  fullName?: string;

  @ApiPropertyOptional({
    description: 'User password (minimum 6 characters if provided)',
    example: 'newpassword123',
    type: String,
    minLength: 6,
  })
  @IsOptional()
  @IsString({ message: 'Password must be a string' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password?: string;

  @ApiPropertyOptional({
    description: 'User role',
    enum: UserRole,
    example: UserRole.ADMIN,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role must be either ADMIN or STUDENT' })
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'Program ID to associate the user with (can be null to remove association)',
    example: 1,
    type: Number,
    nullable: true,
  })
  @IsOptional()
  @IsInt({ message: 'Program ID must be an integer' })
  programId?: number | null;
}

