import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object for authentication response.
 * Contains the JWT access token after successful login.
 */
export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token for authenticated requests',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJyb2xlIjoiQURNSU4iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTcwMDAwMzYwMH0.example',
    type: String,
  })
  access_token: string;
}

