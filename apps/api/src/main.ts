import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import express from 'express';
import { existsSync, mkdirSync } from 'fs';
import { AppModule } from './app.module.js';
import { resolveUploadDir } from './common/upload-dir.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Ensure upload dir exists and serve static
  const configuredDir = resolveUploadDir();
  if (!existsSync(configuredDir)) mkdirSync(configuredDir, { recursive: true });
  app.use('/uploads', express.static(configuredDir));

  const port = process.env.PORT ?? 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`SantriPermit API running on http://localhost:${port}/api`);
}
await bootstrap();
