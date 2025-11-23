import { IsEmail, IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../generated/prisma/enums';

/**
 * Data Transfer Object for updating a user.
 * All fields are optional - only provided fields will be updated.
 */
export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'Full name must be a string' })
  fullName?: string;

  @IsOptional()
  @IsString({ message: 'Password must be a string' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Role must be either ADMIN or STUDENT' })
  role?: UserRole;

  @IsOptional()
  @IsInt({ message: 'Program ID must be an integer' })
  programId?: number | null;
}

