import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { UserRole } from '../../generated/prisma/enums';

/**
 * Data Transfer Object for querying users with pagination and filters.
 */
export class QueryUsersDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  limit?: number = 10;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Role filter must be either ADMIN or STUDENT' })
  role?: UserRole;

  @IsOptional()
  @IsString({ message: 'Search must be a string' })
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Program ID must be an integer' })
  programId?: number;
}

