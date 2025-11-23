import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from '../src/app.module';
import * as converter from 'openapi-to-postmanv2';

async function generatePostmanCollection() {
  let app;
  try {
    console.log('Generating OpenAPI specification...');
    
    app = await NestFactory.create(AppModule, { 
      logger: false,
      abortOnError: false,
    });

    const config = new DocumentBuilder()
      .setTitle('Course Management API')
      .setDescription(
        'API documentation for the Course Management System. This API provides endpoints for user authentication, user management, and program management with role-based access control.',
      )
      .setVersion('1.0')
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management endpoints (ADMIN only)')
      .addTag('programs', 'Program management endpoints')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addServer('http://localhost:4001', 'Local development server')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    const openApiSpec = JSON.stringify(document, null, 2);

    const postmanDir = join(__dirname, '..', '..', 'postman');
    mkdirSync(postmanDir, { recursive: true });

    const openApiPath = join(postmanDir, 'openapi.json');
    writeFileSync(openApiPath, openApiSpec, 'utf-8');
    console.log(`✓ OpenAPI specification saved to: ${openApiPath}`);

    console.log('Converting OpenAPI to Postman collection...');
    
    await new Promise<void>((resolve, reject) => {
      converter.convert(
        { type: 'string', data: openApiSpec },
        {},
        async (err: Error | null, result: any) => {
          try {
            if (err) {
              console.error('Error converting OpenAPI to Postman:', err);
              if (app) {
                await app.close();
              }
              reject(err);
              return;
            }

            if (!result || !result.output || !result.output[0] || !result.output[0].data) {
              console.error('Invalid conversion result structure:', JSON.stringify(result, null, 2));
              if (app) {
                await app.close();
              }
              reject(new Error('Invalid conversion result structure'));
              return;
            }

            const collection = result.output[0].data;
            const postmanPath = join(
              postmanDir,
              'course-management-api.postman_collection.json',
            );

            writeFileSync(postmanPath, JSON.stringify(collection, null, 2), 'utf-8');
            console.log(`✓ Postman collection saved to: ${postmanPath}`);
            console.log('\n✅ Postman collection generated successfully!');
            console.log(`   Import the collection from: ${postmanPath}`);

            if (app) {
              await app.close();
            }
            resolve();
          } catch (error) {
            if (app) {
              await app.close();
            }
            reject(error);
          }
        },
      );
    });
  } catch (error) {
    console.error('Error generating Postman collection:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    if (app) {
      await app.close();
    }
    process.exit(1);
  }
}

generatePostmanCollection();
