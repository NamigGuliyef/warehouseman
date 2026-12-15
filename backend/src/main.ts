import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Nginx arxasında real istifadəçi IP-si (sorğu limiti hər istifadəçi üçün ayrıca sayılsın)
  app.set('trust proxy', 'loopback');
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 8095;

  app.use(json({ limit: '15mb' }));
  app.use(urlencoded({ extended: true, limit: '15mb' }));

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Warehouseman.az API')
    .setDescription(
      'Anbar İdarəetməsi, Vakansiyalar, CV Bazası, Kurslar, Testlər, AI Anbar Meneceri və Admin Panel API',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  Logger.log(
    `Backend işə düşdü: http://localhost:${port}/api/v1 | Swagger: http://localhost:${port}/api/docs`,
    'Bootstrap',
  );
}

bootstrap();
