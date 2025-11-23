import { PartialType } from '@nestjs/swagger';
import { CreateProgramDto } from './create-program.dto';

/**
 * Data Transfer Object for updating a program.
 * All fields are optional - only provided fields will be updated.
 * Uses PartialType to inherit all fields from CreateProgramDto as optional.
 */
export class UpdateProgramDto extends PartialType(CreateProgramDto) {}

