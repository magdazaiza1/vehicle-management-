import swaggerJsdoc from 'swagger-jsdoc';
import { Express } from 'express';
import path from 'path';
import express from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Vehicle Management API',
      version: '1.0.0',
      description: 'A comprehensive API for managing vehicle fleet operations',
      contact: {
        name: 'API Support',
        email: 'support@vehiclemanagement.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5001',
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Vehicle: {
          type: 'object',
          required: ['id', 'licensePlate', 'status', 'createdAt'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique vehicle identifier'
            },
            licensePlate: {
              type: 'string',
              pattern: '^[A-Z]{3}-[0-9]{3}$',
              description: 'Vehicle license plate in format ABC-123',
              example: 'ABC-123'
            },
            status: {
              type: 'string',
              enum: ['AVAILABLE', 'IN_USE', 'MAINTENANCE'],
              description: 'Current vehicle status'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Vehicle creation timestamp'
            }
          }
        },
        CreateVehicleRequest: {
          type: 'object',
          required: ['licensePlate'],
          properties: {
            licensePlate: {
              type: 'string',
              pattern: '^[A-Z]{3}-[0-9]{3}$',
              description: 'Vehicle license plate in format ABC-123',
              example: 'XYZ-789'
            }
          }
        },
        UpdateVehicleRequest: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['AVAILABLE', 'IN_USE', 'MAINTENANCE'],
              description: 'New vehicle status'
            }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Indicates if the request was successful'
            },
            data: {
              description: 'Response data (varies by endpoint)'
            },
            error: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  description: 'Error message'
                },
                code: {
                  type: 'string',
                  description: 'Error code'
                }
              }
            }
          }
        },
        MaintenanceStats: {
          type: 'object',
          properties: {
            currentCount: {
              type: 'integer',
              description: 'Current number of vehicles in maintenance'
            },
            maxAllowed: {
              type: 'integer',
              description: 'Maximum allowed vehicles in maintenance'
            },
            totalVehicles: {
              type: 'integer',
              description: 'Total number of vehicles in fleet'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const swaggerUiPath = path.dirname(require.resolve('swagger-ui-dist'));
  
  // Serve the Swagger JSON spec FIRST
  app.get('/api-docs/swagger.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });
  
  // Serve custom Swagger UI HTML at root path
  app.get('/api-docs', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Vehicle Management API</title>
        <link rel="stylesheet" type="text/css" href="/api-docs/swagger-ui.css" />
        <style>
          html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
          *, *:before, *:after { box-sizing: inherit; }
          body { margin:0; padding:0; background: #fafafa; }
          .swagger-ui .topbar { display: none; }
        </style>
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="/api-docs/swagger-ui-bundle.js" charset="UTF-8"></script>
        <script src="/api-docs/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
        <script>
          window.onload = function() {
            const ui = SwaggerUIBundle({
              url: "/api-docs/swagger.json",
              dom_id: '#swagger-ui',
              deepLinking: true,
              presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIStandalonePreset
              ],
              plugins: [
                SwaggerUIBundle.plugins.DownloadUrl
              ],
              layout: "StandaloneLayout",
              validatorUrl: null // Disable validator badge
            });
            window.ui = ui;
          };
        </script>
      </body>
      </html>
    `);
  });
  
  // Middleware to block swagger-initializer.js (it has the petstore default)
  app.use('/api-docs', (req, res, next) => {
    if (req.path === '/swagger-initializer.js' || req.path === 'swagger-initializer.js') {
      // Return empty JavaScript to prevent petstore from loading
      res.setHeader('Content-Type', 'application/javascript');
      res.send('// Custom initializer - see main HTML page');
      return;
    }
    next();
  });
  
  // Serve static files from swagger-ui-dist LAST (after specific routes)
  app.use('/api-docs', express.static(swaggerUiPath));
};
