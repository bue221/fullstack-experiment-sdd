import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Data Transfer Object for enrolling a user to a program.
 * Validates enrollment input before processing.
 * 
 * Validation Rules:
 * - userId: Required, must be a positive integer
 */
export class EnrollUserDto {
  @ApiProperty({
    description: 'User ID to enroll in the program',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be at least 1' })
  @IsNotEmpty({ message: 'User ID is required' })
  userId: number;
}

