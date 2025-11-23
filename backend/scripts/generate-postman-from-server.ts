import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import * as converter from 'openapi-to-postmanv2';
import * as https from 'https';
import * as http from 'http';

async function fetchOpenApiFromServer(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;

        client.get(url, (res) => {
            if (res.statusCode !== 200) {
                reject(new Error(`Failed to fetch OpenAPI: ${res.statusCode}`));
                return;
            }

            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve(JSON.stringify(json, null, 2));
                } catch (error) {
                    reject(new Error('Invalid JSON response'));
                }
            });
        }).on('error', (error) => {
            reject(error);
        });
    });
}

async function generatePostmanCollectionFromServer() {
    try {
        const serverUrl = process.env.API_URL || 'http://localhost:4001';
        const openApiUrl = `${serverUrl}/api-json`;

        console.log(`Fetching OpenAPI specification from: ${openApiUrl}`);

        const openApiSpec = await fetchOpenApiFromServer(openApiUrl);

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
                (err: Error | null, result: any) => {
                    if (err) {
                        console.error('Error converting OpenAPI to Postman:', err);
                        reject(err);
                        return;
                    }

                    if (!result || !result.output || !result.output[0] || !result.output[0].data) {
                        console.error('Invalid conversion result structure:', JSON.stringify(result, null, 2));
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

                    resolve();
                },
            );
        });
    } catch (error) {
        console.error('Error generating Postman collection:', error);
        if (error instanceof Error) {
            console.error('Error message:', error.message);
            if (error.message.includes('ECONNREFUSED') || error.message.includes('Failed to fetch')) {
                console.error('\n💡 Tip: Make sure the server is running on http://localhost:4001');
                console.error('   Or set API_URL environment variable to your server URL');
                console.error('   Example: API_URL=http://localhost:4001 npm run docs:postman:server');
            }
        }
        process.exit(1);
    }
}

generatePostmanCollectionFromServer();

