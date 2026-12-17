import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async health() {
    let timer: NodeJS.Timeout | undefined;
    let db: string;
    try {
      db = await Promise.race([
        this.prisma.$queryRaw`SELECT 1`.then(() => 'ok'),
        new Promise<string>((resolve) => {
          timer = setTimeout(() => resolve('timeout after 5000ms'), 5000);
        }),
      ]);
    } catch (err) {
      db = err instanceof Error ? err.message : String(err);
    } finally {
      if (timer) clearTimeout(timer);
    }
    return { ok: true, timestamp: new Date().toISOString(), db };
  }
}
