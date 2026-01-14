import helmet from 'helmet';
import * as morgan from 'morgan';
import * as cors from 'cors';
import * as express from 'express';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { EM } from './constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn'],
  });

  /** initialize config service to get access to all the env's */
  console.log('App running on server:', EM.NODE_ENV);

  /** initialize middleware */
  initMiddlewares(app);
  /** Initializing swagger docs */
  initSwaggerDocs(app);

  /** set host and port of server to run it. */
  const host: string = EM.SERVICE_HOST || '0.0.0.0';

  const port: number | string = EM.SERVICE_PORT || 3002;
  /** Connecting all services & start application on (3002, 127.0.0.1) */
  await app.startAllMicroservices();
  await app.listen(port, host);
}

/**
 * @function initMiddlewares
 * @param app (INestApplication)
 */
async function initMiddlewares(app: INestApplication) {
  app.useGlobalPipes(new ValidationPipe());
  app.setGlobalPrefix('/api/v1');
  app.use(morgan('short'));
  
  app.use(cors());
  app.enableCors({ origin: '*' });
  app.use(helmet.dnsPrefetchControl());
  app.use(helmet.frameguard({ action: 'deny' }));
  app.use(helmet.hidePoweredBy());
  app.use(helmet.hsts());
  app.use(helmet.ieNoOpen());
  app.use(helmet.noSniff());
  app.use(helmet.permittedCrossDomainPolicies());
  app.use(helmet.referrerPolicy());
  app.use(helmet.xssFilter());
  app.use(helmet());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  app.use(
    helmet.contentSecurityPolicy({
      useDefaults: true,
      directives: { 'frame-ancestors': "'none'" },
    }),
  );
}

async function initSwaggerDocs(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Admin')
    .setDescription('API Documentation for Gold-Pay-Admin.')
    .setVersion('1.0')
    .addTag('Backend')
    .addServer('https://dev-admin-goldpay-api.staging-host.com/', 'Staging')
    .addServer('http://localhost:3002/', 'Local')
    .setLicense('MIT Licence', 'www.example.com')
    .setContact(
      'Satnam Singh',
      'www.example.com',
      'satnam.singh@antiersolutions.com',
    )
    .addBearerAuth()
    .build();

  /** creating a documentation */
  const document = SwaggerModule.createDocument(app, config);
  
  // Enable Swagger for all environments
  SwaggerModule.setup('swagger-docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: 'Gold Pay Admin API Documentation',
  });
}

bootstrap(); 