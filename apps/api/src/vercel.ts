import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import express from 'express';
import { existsSync, mkdirSync } from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import { AppModule } from './app.module.js';
import { resolveUploadDir } from './common/upload-dir.js';

let appPromise: Promise<express.Express> | undefined;

async function bootstrap(): Promise<express.Express> {
  console.log('[vercel] bootstrapping Nest application');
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

  // Di Vercel folder proyek read-only, resolveUploadDir() mengarah ke /tmp/uploads
  const uploadDir = resolveUploadDir();
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadDir));

  await app.init();
  console.log('[vercel] Nest application initialized');
  return app.getHttpAdapter().getInstance() as express.Express;
}

export default async function vercelHandler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    appPromise ??= bootstrap();
    const expressApp = await appPromise;
    expressApp(req, res);
  } catch (err) {
    appPromise = undefined;
    console.error('[vercel] bootstrap/handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      }),
    );
  }
}
