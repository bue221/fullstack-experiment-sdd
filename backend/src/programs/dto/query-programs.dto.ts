import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ProgramStatus } from '../../generated/prisma/enums';

/**
 * Data Transfer Object for querying programs with pagination and filtering.
 * 
 * Supports advanced filtering by:
 * - status: Filter by program status (ACTIVE, INACTIVE, ARCHIVED)
 * - name: Filter by program name (case-insensitive partial match)
 */
export class QueryProgramsDto {
  @ApiPropertyOptional({
    description: 'Page number for pagination (starts at 1)',
    example: 1,
    type: Number,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    type: Number,
    minimum: 1,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Filter by program status',
    enum: ProgramStatus,
    example: ProgramStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(ProgramStatus, { message: 'Status must be one of: ACTIVE, INACTIVE, ARCHIVED' })
  status?: ProgramStatus;

  @ApiPropertyOptional({
    description: 'Filter by program name (case-insensitive partial match)',
    example: 'React',
    type: String,
  })
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  name?: string;
}

