import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Webhook signatures are computed over the bytes as sent, so the raw body
    // must survive JSON parsing.
    rawBody: true,
  });

  const config = app.get(ConfigService);
  const logger = new Logger('bootstrap');

  // Requests arrive through the web app's /api rewrite. Trust only the proxy
  // hops configured (default: loopback) so X-Forwarded-For cannot be spoofed
  // to dodge rate limits.
  app.set('trust proxy', process.env.TRUST_PROXY ?? 'loopback');

  app.setGlobalPrefix(config.get<string>('globalPrefix', 'api'));
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.enableCors({
    origin: config.get<string[]>('corsOrigins', ['http://localhost:3000']),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );
  app.enableShutdownHooks();
  app.get(PrismaService).enableShutdownHooks(app);

  const swagger = new DocumentBuilder()
    .setTitle('New Light Tour and Travel API')
    .setDescription('Tours, hotels, vehicles, experiences, events, bookings and payments')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));

  const port = config.get<number>('port', 4000);
  await app.listen(port);
  logger.log(`API on http://localhost:${port}/${config.get<string>('globalPrefix', 'api')}`);
  logger.log(`Swagger on http://localhost:${port}/docs`);
}

void bootstrap();
