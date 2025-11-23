import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './auth/decorators/public.decorator';

/**
 * App Controller.
 * Root controller for basic application endpoints.
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * Health check endpoint.
   * Public endpoint to verify application is running.
   * 
   * @returns Health status message
   */
  @Public() // Allow public access without authentication
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
