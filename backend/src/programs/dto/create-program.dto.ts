import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty, IsOptional, IsString, registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';
import { ProgramStatus } from '../../generated/prisma/enums';

/**
 * Custom validator decorator to ensure a date is in the future.
 * 
 * @param validationOptions - Optional validation options
 * @returns Decorator function
 */
function IsFutureDate(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isFutureDate',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value) {
            return false;
          }
          
          // Check if value is a valid date
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return false;
          }
          
          const now = new Date();
          // Set time to 00:00:00 for comparison to only check the date part
          now.setHours(0, 0, 0, 0);
          date.setHours(0, 0, 0, 0);
          return date > now;
        },
        defaultMessage(args: ValidationArguments) {
          return 'Start date must be greater than the current date';
        },
      },
    });
  };
}

/**
 * Data Transfer Object for creating a new program.
 * Validates program input before creation.
 * 
 * Validation Rules:
 * - name: Required, must be a non-empty string
 * - startDate: Required, must be a valid date and must be greater than current date
 * - description: Optional string
 * - status: Optional, defaults to ACTIVE if not provided
 */
export class CreateProgramDto {
  @ApiProperty({
    description: 'Program name (required)',
    example: 'Full Stack Development Bootcamp',
    type: String,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  @ApiProperty({
    description: 'Program start date (must be in the future)',
    example: '2024-06-01T00:00:00.000Z',
    type: Date,
  })
  @Type(() => Date)
  @IsDate({ message: 'Start date must be a valid date' })
  @IsNotEmpty({ message: 'Start date is required' })
  @IsFutureDate({ message: 'Start date must be greater than the current date' })
  startDate: Date;

  @ApiPropertyOptional({
    description: 'Program description',
    example: 'Intensive bootcamp covering frontend and backend technologies',
    type: String,
  })
  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;

  @ApiPropertyOptional({
    description: 'Program status',
    enum: ProgramStatus,
    example: ProgramStatus.ACTIVE,
    default: ProgramStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(ProgramStatus, { message: 'Status must be one of: ACTIVE, INACTIVE, ARCHIVED' })
  status?: ProgramStatus;
}

