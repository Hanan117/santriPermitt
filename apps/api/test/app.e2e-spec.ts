import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppController } from './../src/app.controller.js';
import { AppService } from './../src/app.service.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication;
  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: PrismaService, useValue: { $queryRaw: async () => [{}] } },
      ],
    }).compile();
    app = mod.createNestApplication();
    await app.init();
  });
  it('/ (GET)', () => request(app.getHttpServer()).get('/').expect(200).expect('Hello World!'));
  it('/health (GET)', () =>
    request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => { if (res.body.db !== 'ok') throw new Error('db not ok'); }));
  afterEach(async () => { await app.close(); });
});
